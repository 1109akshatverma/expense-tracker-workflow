import {
  checkRateLimit,
  dbGetJson,
  dbSetJson,
  extractBearerToken,
  resolveUserByToken
} from '../_lib/store.js';
import { getTodayIstIso, parseExpenseText } from '../_lib/parseExpense.js';

const ALLOWED_CATEGORIES = new Set([
  'Food & Groceries',
  'Housing & Rent',
  'Bills & Utilities',
  'Travel & Fuel',
  'Shopping',
  'Health',
  'EMI / Loans',
  'Other'
]);

const MAX_PENDING_ITEMS = 200;

function formatInrSpoken(val) {
  const num = Number(val) || 0;
  return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', message: 'Please use POST.' });
  }

  try {
    const rawToken = extractBearerToken(req);
    if (!rawToken) {
      return res.status(401).json({
        error: 'Missing API token',
        message: 'Missing API token. Add Authorization: Bearer your token in the Shortcut.'
      });
    }

    const auth = await resolveUserByToken(rawToken);
    if (!auth) {
      return res.status(401).json({
        error: 'Invalid or revoked API token',
        message: 'Your WealthFlow token is invalid or revoked. Generate a new one in Settings.'
      });
    }

    const { username, hash, meta } = auth;
    const rl = await checkRateLimit(`wf:rl:${hash.slice(0, 16)}`, 30, 60);
    if (!rl.allowed) {
      return res.status(429).json({
        error: 'Too many requests',
        message: 'Too many requests right now. Please wait a minute and try again.'
      });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const source = String(body.source || 'siri').trim().toLowerCase().slice(0, 20) || 'siri';

    let item = null;
    if (body.text && String(body.text).trim()) {
      const parsed = parseExpenseText(String(body.text).trim());
      if (!parsed || !parsed.ok) {
        return res.status(400).json({
          ok: false,
          error: parsed?.error || 'Could not parse expense text.',
          message: parsed?.error || "I didn't catch an amount. Try saying: spent 450 on Swiggy."
        });
      }
      item = parsed;
    } else if (body.amount !== undefined) {
      const amount = Number(body.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        return res.status(400).json({
          ok: false,
          error: 'Invalid amount',
          message: 'Please provide a valid positive amount.'
        });
      }
      const category = ALLOWED_CATEGORIES.has(body.category) ? body.category : 'Other';
      const title = String(body.title || body.description || category).trim().slice(0, 80) || 'Quick Expense';
      const date = /^\d{4}-\d{2}-\d{2}$/.test(String(body.date || ''))
        ? String(body.date)
        : getTodayIstIso();
      item = {
        ok: true,
        title,
        amount: Math.round(amount * 100) / 100,
        category,
        date,
        rawText: String(body.rawText || `${title} ${amount}`).trim()
      };
    } else {
      return res.status(400).json({
        ok: false,
        error: 'Provide text or amount',
        message: "I didn't hear anything to log. Try saying: spent 450 on Swiggy."
      });
    }

    const pendingKey = `wf:pending:${username}`;
    const existing = (await dbGetJson(pendingKey)) || [];
    const list = Array.isArray(existing) ? existing : [];

    // 60-second duplicate guard against accidental Siri/Shortcut double-fires
    const nowMs = Date.now();
    const isDuplicate = list.some(prev => {
      if (!prev || !prev.createdAt) return false;
      const ageMs = nowMs - Date.parse(prev.createdAt);
      if (ageMs < 0 || ageMs > 60_000) return false;
      return (
        Number(prev.amount) === Number(item.amount) &&
        String(prev.rawText || '').toLowerCase() === String(item.rawText || '').toLowerCase()
      );
    });

    const nowIso = new Date(nowMs).toISOString();
    if (isDuplicate) {
      return res.status(200).json({
        ok: true,
        duplicate: true,
        message: `Already saved ${formatInrSpoken(item.amount)} for ${item.title} in Pending Review.`
      });
    }

    const pendingEntry = {
      id: `p-${nowMs}-${Math.floor(Math.random() * 1000)}`,
      title: item.title,
      amount: item.amount,
      category: item.category,
      date: item.date,
      rawText: item.rawText,
      source,
      createdAt: nowIso
    };

    const nextList = [pendingEntry, ...list].slice(0, MAX_PENDING_ITEMS);
    await dbSetJson(pendingKey, nextList);

    // Update token lastUsedAt metadata
    await dbSetJson(`wf:user-token:${username}`, {
      ...meta,
      lastUsedAt: nowIso
    });

    const spokenDate = item.date === getTodayIstIso() ? '' : ` on ${item.date}`;
    return res.status(201).json({
      ok: true,
      item: pendingEntry,
      pendingCount: nextList.length,
      message: `Added ${formatInrSpoken(item.amount)} for ${item.title} under ${item.category}${spokenDate} to Pending Review.`
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err.message || 'Failed to save expense',
      message: 'Something went wrong saving your expense. Please try again.'
    });
  }
}
