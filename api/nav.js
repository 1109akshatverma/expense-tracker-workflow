const ALLOWED_CODES = new Set(['145137', '120403', '118955', '119800', '118632']);
const AMFI_URLS = [
  'https://portal.amfiindia.com/spages/NAVAll.txt',
  'https://www.amfiindia.com/spages/NAVAll.txt'
];
const AMFI_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

const MONTH_MAP = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
};

let amfiCache = {
  fetchedAt: 0,
  navs: {}
};

function parseNavDateMs(dateStr) {
  const s = String(dateStr || '').trim();
  if (!s) return 0;

  // DD-MMM-YYYY (AMFI format, e.g. 31-Dec-2026)
  let m = s.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/);
  if (m) {
    const mon = MONTH_MAP[m[2].toLowerCase()];
    if (mon !== undefined) {
      return Date.UTC(Number(m[3]), mon, Number(m[1]));
    }
  }

  // DD-MM-YYYY (mfapi.in format, e.g. 24-12-2026)
  m = s.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (m) {
    return Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  }

  // YYYY-MM-DD (ISO format)
  m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) {
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }

  const parsed = Date.parse(s);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isNewerOrEqual(candidateDate, existingDate) {
  if (!existingDate) return true;
  if (!candidateDate) return false;
  return parseNavDateMs(candidateDate) >= parseNavDateMs(existingDate);
}

async function fetchWithTimeout(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        'Accept': 'text/plain, application/json, */*'
      }
    });
  } finally {
    clearTimeout(timer);
  }
}

function parseAmfiNavAll(text, targetCodes) {
  const lines = String(text || '').split(/\r?\n/);
  let codeIdx = 0;
  let navIdx = -1;
  let dateIdx = -1;
  const results = {};

  for (const rawLine of lines) {
    if (!rawLine || !rawLine.includes(';')) continue;
    const parts = rawLine.split(';').map(p => p.trim());

    if (parts[0].toLowerCase() === 'scheme code') {
      codeIdx = 0;
      navIdx = parts.findIndex(p => p.toLowerCase().includes('net asset value'));
      dateIdx = parts.findIndex(p => p.toLowerCase() === 'date');
      continue;
    }

    if (parts.length < 6) continue;
    const code = parts[codeIdx];
    if (!targetCodes.has(code)) continue;

    // Support both AMFI's 8-column format (with Plan;Option) and legacy 6-column format
    const resolvedNavIdx = navIdx >= 0 && navIdx < parts.length ? navIdx : parts.length - 2;
    const resolvedDateIdx = dateIdx >= 0 && dateIdx < parts.length ? dateIdx : parts.length - 1;

    const nav = parseFloat(parts[resolvedNavIdx]);
    const date = parts[resolvedDateIdx] || '';
    if (Number.isFinite(nav) && nav > 0) {
      results[code] = {
        schemeCode: code,
        nav,
        date,
        source: 'amfi'
      };
      if (Object.keys(results).length === targetCodes.size) {
        break;
      }
    }
  }

  return results;
}

async function fetchFromAmfi(force = false) {
  const now = Date.now();
  const cacheFresh = !force && (now - amfiCache.fetchedAt < AMFI_CACHE_TTL_MS);
  if (cacheFresh && Object.keys(amfiCache.navs).length === ALLOWED_CODES.size) {
    return amfiCache.navs;
  }

  for (const url of AMFI_URLS) {
    try {
      const r = await fetchWithTimeout(url, 12000);
      if (!r.ok) continue;
      const text = await r.text();
      const parsed = parseAmfiNavAll(text, ALLOWED_CODES);
      if (Object.keys(parsed).length > 0) {
        const merged = { ...amfiCache.navs };
        for (const [code, entry] of Object.entries(parsed)) {
          const prev = merged[code];
          if (!prev || isNewerOrEqual(entry.date, prev.date)) {
            merged[code] = entry;
          }
        }
        amfiCache = {
          fetchedAt: now,
          navs: merged
        };
        return merged;
      }
    } catch {
      // try next AMFI mirror
    }
  }

  return Object.keys(amfiCache.navs).length > 0 ? amfiCache.navs : {};
}

async function fetchFromMfApi(code) {
  const urls = [
    `https://api.mfapi.in/mf/${code}/latest`,
    `https://api.mfapi.in/mf/${code}`
  ];

  for (const url of urls) {
    try {
      const r = await fetchWithTimeout(url, 8000);
      if (!r.ok) continue;
      const json = await r.json();
      const latest = json && Array.isArray(json.data) && json.data[0];
      const nav = latest && latest.nav ? parseFloat(latest.nav) : NaN;
      if (Number.isFinite(nav) && nav > 0) {
        return {
          schemeCode: code,
          nav,
          date: latest.date || '',
          source: 'mfapi'
        };
      }
    } catch {
      // try next fallback
    }
  }

  return null;
}

function pickFresher(primary, fallback) {
  if (primary && fallback) {
    const pMs = parseNavDateMs(primary.date);
    const fMs = parseNavDateMs(fallback.date);
    return fMs > pMs ? fallback : primary;
  }
  return primary || fallback || null;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const force = req.query.force === '1';
  const rawSingle = req.query.code !== undefined ? String(req.query.code || '').trim() : null;
  const rawBatch = req.query.codes !== undefined ? String(req.query.codes || '').trim() : null;

  let requestedCodes;
  const singleMode = rawSingle !== null;

  if (singleMode) {
    if (!ALLOWED_CODES.has(rawSingle)) {
      return res.status(400).json({ error: 'Unsupported scheme code' });
    }
    requestedCodes = [rawSingle];
  } else if (rawBatch) {
    requestedCodes = rawBatch
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    if (requestedCodes.length === 0 || requestedCodes.some(c => !ALLOWED_CODES.has(c))) {
      return res.status(400).json({ error: 'Unsupported scheme code' });
    }
  } else {
    requestedCodes = Array.from(ALLOWED_CODES);
  }

  const amfiNavs = await fetchFromAmfi(force);
  const resolved = {};
  const missing = [];

  for (const code of requestedCodes) {
    if (amfiNavs[code]) {
      resolved[code] = amfiNavs[code];
    } else {
      missing.push(code);
    }
  }

  if (missing.length > 0) {
    const fallbacks = await Promise.all(missing.map(code => fetchFromMfApi(code)));
    missing.forEach((code, idx) => {
      const best = pickFresher(resolved[code], fallbacks[idx]);
      if (best) resolved[code] = best;
    });
  }

  const resolvedList = Object.values(resolved);
  if (resolvedList.length === 0) {
    return res.status(502).json({ error: 'AMFI NAV temporarily unavailable' });
  }

  const allFromAmfi = resolvedList.length === requestedCodes.length &&
    resolvedList.every(item => item.source === 'amfi');

  if (force) {
    res.setHeader('Cache-Control', 'no-store');
  } else if (allFromAmfi) {
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  } else {
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
  }

  if (singleMode) {
    return res.status(200).json(resolved[rawSingle]);
  }

  return res.status(200).json({
    navs: resolved,
    source: allFromAmfi ? 'amfi' : 'mixed',
    fetchedAt: new Date().toISOString()
  });
}
