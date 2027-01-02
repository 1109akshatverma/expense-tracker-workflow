import crypto from 'node:crypto';

const COOKIE_NAME = 'wf_session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function getRedisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    throw new Error('Database not configured. Add Upstash Redis in Vercel Storage settings.');
  }
  return { url: url.replace(/\/$/, ''), token };
}

async function redisCommand(commandArgs) {
  const { url, token } = getRedisConfig();
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(commandArgs)
  });
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error || `Redis error (${res.status})`);
  }
  return data.result;
}

export async function dbGetJson(key) {
  const raw = await redisCommand(['GET', key]);
  if (!raw) return null;
  try {
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    return null;
  }
}

export async function dbSetJson(key, value) {
  await redisCommand(['SET', key, JSON.stringify(value)]);
}

export async function dbDelete(key) {
  await redisCommand(['DEL', key]);
}

export async function dbIncrWithTtl(key, ttlSeconds) {
  const count = await redisCommand(['INCR', key]);
  if (count === 1 && ttlSeconds > 0) {
    await redisCommand(['EXPIRE', key, ttlSeconds]);
  }
  return Number(count) || 0;
}

export function generateApiToken() {
  return 'wf_' + crypto.randomBytes(24).toString('base64url');
}

export function hashApiToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken || '')).digest('hex');
}

export function extractBearerToken(req) {
  const auth = String(req.headers.authorization || req.headers.Authorization || '').trim();
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (match && match[1]) return match[1].trim();
  const headerTok = String(req.headers['x-api-token'] || '').trim();
  return headerTok || null;
}

export async function resolveUserByToken(rawToken) {
  if (!rawToken || !rawToken.startsWith('wf_')) return null;
  const hash = hashApiToken(rawToken);
  const record = await dbGetJson(`wf:token:${hash}`);
  if (!record || !record.username) return null;
  // Confirm user still has this token hash active
  const meta = await dbGetJson(`wf:user-token:${record.username}`);
  if (!meta || meta.hash !== hash) return null;
  return { username: record.username, hash, meta };
}

export async function checkRateLimit(bucketKey, maxPerWindow = 30, windowSeconds = 60) {
  const count = await dbIncrWithTtl(bucketKey, windowSeconds);
  return { allowed: count <= maxPerWindow, count };
}

function getSessionSecret() {
  return process.env.SESSION_SECRET || process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || 'wealthflow-change-me';
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash || '').split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createSessionToken(username) {
  const payload = Buffer.from(JSON.stringify({
    u: username,
    exp: Date.now() + SESSION_MAX_AGE * 1000
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function parseSessionCookie(req) {
  const header = req.headers.cookie || '';
  const match = header.split(';').map(s => s.trim()).find(s => s.startsWith(COOKIE_NAME + '='));
  if (!match) return null;
  const token = decodeURIComponent(match.slice(COOKIE_NAME.length + 1));
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.u || !parsed.exp || Date.now() > parsed.exp) return null;
    return parsed.u;
  } catch {
    return null;
  }
}

export function setSessionCookie(res, username) {
  const token = createSessionToken(username);
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_MAX_AGE}`
  ];
  if (isProd) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

export function normalizeUsername(u) {
  return String(u || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
}

export function defaultUserData() {
  return {
    darkMode: false,
    monthlyBudget: 40000,
    holdings: [],
    expenses: [],
    incomes: []
  };
}
