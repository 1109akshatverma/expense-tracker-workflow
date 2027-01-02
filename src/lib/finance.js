export const MFAPI_BASE = 'https://api.mfapi.in';
export const LOCAL_USERS_KEY = 'wf_local_users_v1';
export const LOCAL_SESSION_KEY = 'wf_local_session_v1';
export const SNOW_PREF_KEY = 'wf_snow_enabled_v1';
export const PRIVACY_PREF_KEY = 'wf_privacy_mode_v1';

// ONLY your 5 Zerodha Coin Mutual Funds (Verified AMFI Direct Plan - Growth scheme codes)
export const ALLOWED_FUNDS = [
  { schemeCode: '145137', name: 'Invesco India Smallcap Fund', fallbackNav: 59.57, fallbackDate: '31-Dec-2026' },
  { schemeCode: '120403', name: 'Invesco India Midcap Fund', fallbackNav: 262.75, fallbackDate: '31-Dec-2026' },
  { schemeCode: '118955', name: 'HDFC Flexi Cap Fund', fallbackNav: 2430.255, fallbackDate: '31-Dec-2026' },
  { schemeCode: '119800', name: 'SBI Liquid Fund', fallbackNav: 4527.2831, fallbackDate: '31-Dec-2026' },
  { schemeCode: '118632', name: 'Nippon India Large Cap Fund', fallbackNav: 106.1664, fallbackDate: '31-Dec-2026' }
];

export const EXPENSE_CATEGORIES = [
  'Food & Groceries',
  'Housing & Rent',
  'Bills & Utilities',
  'Travel & Fuel',
  'Shopping',
  'Health',
  'EMI / Loans',
  'Other'
];

export function emptyData() {
  return {
    darkMode: false,
    monthlyBudget: 40000,
    holdings: [],
    expenses: [],
    incomes: [],
    recurringItems: [],
    netWorthHistory: []
  };
}

export function getApiBase() {
  return (window.location.protocol === 'http:' || window.location.protocol === 'https:')
    ? window.location.origin
    : '';
}

export async function sha256Hex(text) {
  if (window.crypto && window.crypto.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 0;
  for (let i = 0; i < text.length; i++) h = ((h << 5) - h + text.charCodeAt(i)) | 0;
  return String(h);
}

export function readLocalJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeLocalJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

export function fmtINR(val, decimals = 0) {
  const num = Number(val) || 0;
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
  return (num < 0 ? '-₹' : '₹') + formatted;
}

export function fmtNav(val) {
  const num = Number(val) || 0;
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4
  });
  return (num < 0 ? '-₹' : '₹') + formatted;
}

export function getTodayIsoLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getCurrentMonthKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function formatMonthLabel(ym) {
  if (ym === 'all') return 'All Months';
  const m = String(ym || '').match(/^(\d{4})-(\d{2})$/);
  if (!m) return ym;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, 1);
  return d.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
}

export function buildMonthOptions(expenses = [], incomes = [], selectedMonth = '') {
  const months = new Set();
  const now = new Date();
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  expenses.forEach(e => {
    if (e && typeof e.date === 'string' && /^\d{4}-\d{2}/.test(e.date)) {
      months.add(e.date.slice(0, 7));
    }
  });
  incomes.forEach(inc => {
    if (inc && typeof inc.date === 'string' && /^\d{4}-\d{2}/.test(inc.date)) {
      months.add(inc.date.slice(0, 7));
    }
  });
  if (selectedMonth && selectedMonth !== 'all') months.add(selectedMonth);
  return Array.from(months).sort((a, b) => b.localeCompare(a));
}

export function filterByMonth(items = [], selectedMonth) {
  if (selectedMonth === 'all') return items;
  return items.filter(x => (x.date || '').startsWith(selectedMonth));
}

const NAV_MONTH_MAP = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
};

export function parseNavDateMs(dateStr) {
  const s = String(dateStr || '').trim();
  if (!s) return 0;

  let m = s.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/);
  if (m) {
    const mon = NAV_MONTH_MAP[m[2].toLowerCase()];
    if (mon !== undefined) return Date.UTC(Number(m[3]), mon, Number(m[1]));
  }
  m = s.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (m) return Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));

  const parsed = Date.parse(s);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function shouldApplyNav(existingDate, incomingDate) {
  if (!existingDate) return true;
  if (!incomingDate) return false;
  return parseNavDateMs(incomingDate) >= parseNavDateMs(existingDate);
}

export function isoToUtcMs(iso) {
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return 0;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function computeDeposit(h) {
  const rate = Number(h.rate) || 0;
  const tenureMonths = Math.max(1, Number(h.tenureMonths) || 12);
  const start = h.startDate ? new Date(h.startDate + 'T00:00:00') : new Date();
  const today = new Date();
  const maturityDate = new Date(start);
  maturityDate.setMonth(maturityDate.getMonth() + tenureMonths);

  const effectiveToday = today > maturityDate ? maturityDate : today;
  const msElapsed = Math.max(0, effectiveToday - start);
  const yearsElapsed = msElapsed / (1000 * 60 * 60 * 24 * 365);
  const totalYears = tenureMonths / 12;

  if (h.subtype === 'RD') {
    const monthly = Number(h.amount) || 0;
    let monthsPaid = (effectiveToday.getFullYear() - start.getFullYear()) * 12 + (effectiveToday.getMonth() - start.getMonth()) + 1;
    if (effectiveToday.getDate() < start.getDate()) monthsPaid -= 1;
    monthsPaid = Math.max(0, Math.min(tenureMonths, monthsPaid));

    const investedSoFar = monthly * monthsPaid;
    let currentVal = 0;
    for (let k = 0; k < monthsPaid; k++) {
      const instDate = new Date(start);
      instDate.setMonth(instDate.getMonth() + k);
      const tYears = Math.max(0, (effectiveToday - instDate) / (1000 * 60 * 60 * 24 * 365));
      currentVal += monthly * Math.pow(1 + rate / 400, 4 * tYears);
    }

    let maturityVal = 0;
    for (let k = 0; k < tenureMonths; k++) {
      const remYears = (tenureMonths - k) / 12;
      maturityVal += monthly * Math.pow(1 + rate / 400, 4 * remYears);
    }

    return {
      invested: investedSoFar,
      current: currentVal,
      maturityVal,
      detail: `${monthsPaid}/${tenureMonths} installments • ${rate}% p.a.`
    };
  }

  const principal = Number(h.amount) || 0;
  const currentVal = principal * Math.pow(1 + rate / 400, 4 * yearsElapsed);
  const maturityVal = principal * Math.pow(1 + rate / 400, 4 * totalYears);
  return {
    invested: principal,
    current: currentVal,
    maturityVal,
    detail: `${rate}% p.a. • Matures ${maturityDate.toISOString().slice(0, 10)}`
  };
}

export function getHoldingValuation(h) {
  if (h.type === 'mf') {
    return { invested: Number(h.invested) || 0, current: (Number(h.units) || 0) * (Number(h.nav) || 0) };
  }
  if (h.type === 'deposit') {
    const d = computeDeposit(h);
    return { invested: d.invested, current: d.current, depositInfo: d };
  }
  return { invested: Number(h.invested) || 0, current: Number(h.current) || 0 };
}

export function computeXirr(cashflows) {
  if (!cashflows || cashflows.length < 2) return null;
  const hasNeg = cashflows.some(c => c.amount < 0);
  const hasPos = cashflows.some(c => c.amount > 0);
  if (!hasNeg || !hasPos) return null;
  const t0 = cashflows[0].dateMs;
  const tLast = cashflows[cashflows.length - 1].dateMs;
  if ((tLast - t0) < 2 * 24 * 60 * 60 * 1000) return null;

  const yearMs = 365 * 24 * 60 * 60 * 1000;
  const npv = (rate) => cashflows.reduce((s, c) => s + c.amount / Math.pow(1 + rate, (c.dateMs - t0) / yearMs), 0);
  const dnpv = (rate) => cashflows.reduce((s, c) => {
    const t = (c.dateMs - t0) / yearMs;
    return s - (t * c.amount) / Math.pow(1 + rate, t + 1);
  }, 0);

  let r = 0.12;
  for (let i = 0; i < 60; i++) {
    if (r <= -0.999) break;
    const f = npv(r);
    const df = dnpv(r);
    if (!Number.isFinite(f) || !Number.isFinite(df) || Math.abs(df) < 1e-12) break;
    const next = r - f / df;
    if (!Number.isFinite(next) || next <= -0.999 || next > 100) break;
    if (Math.abs(next - r) < 1e-7) return next * 100;
    r = next;
  }

  let lo = -0.95;
  let hi = 5.0;
  let fLo = npv(lo);
  let fHi = npv(hi);
  if (!Number.isFinite(fLo) || !Number.isFinite(fHi) || fLo * fHi > 0) return null;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const fMid = npv(mid);
    if (Math.abs(fMid) < 1e-6 || (hi - lo) < 1e-7) return mid * 100;
    if (fLo * fMid <= 0) {
      hi = mid;
      fHi = fMid;
    } else {
      lo = mid;
      fLo = fMid;
    }
  }
  return null;
}

export function calcUnitsForPurchase(grossAmount, purchaseNav, dateIso, includeStampDuty) {
  const amt = Number(grossAmount) || 0;
  const nav = Number(purchaseNav) || 0;
  if (amt <= 0 || nav <= 0) return 0;
  const stampApplies = includeStampDuty && (!dateIso || dateIso >= '2020-07-01');
  const netAmt = stampApplies ? amt * (1 - 0.00005) : amt;
  return netAmt / nav;
}

export function summarizeEntries(entries, currentNav) {
  let totalInvested = 0;
  let totalUnits = 0;
  const cashflows = [];
  for (const en of entries) {
    const amt = Number(en.amount) || 0;
    const units = Number(en.units) || 0;
    totalInvested += amt;
    totalUnits += units;
    if (amt > 0 && en.date) {
      cashflows.push({ dateMs: isoToUtcMs(en.date), amount: -amt });
    }
  }
  const avgNav = totalUnits > 0 ? totalInvested / totalUnits : 0;
  const refNav = Number(currentNav) > 0 ? Number(currentNav) : avgNav;
  const currentVal = totalUnits * refNav;
  const pnl = currentVal - totalInvested;
  const pnlPct = totalInvested > 0 ? (pnl / totalInvested) * 100 : 0;

  let xirr = null;
  if (cashflows.length > 0 && currentVal > 0) {
    const todayMs = isoToUtcMs(getTodayIsoLocal());
    const latestEntryMs = Math.max(...cashflows.map(c => c.dateMs));
    cashflows.push({ dateMs: Math.max(todayMs, latestEntryMs), amount: currentVal });
    cashflows.sort((a, b) => a.dateMs - b.dateMs);
    xirr = computeXirr(cashflows);
  }

  return { totalInvested, totalUnits, avgNav, refNav, currentVal, pnl, pnlPct, xirr };
}

export async function fetchWithTimeout(url, ms = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { cache: 'no-store', signal: controller.signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) throw new Error('Non-JSON response');
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchAllNavsBatch(force = false) {
  const base = getApiBase();
  if (!base) return null;
  try {
    const qs = force ? `?force=1&_=${Date.now()}` : '';
    const json = await fetchWithTimeout(`${base}/api/nav${qs}`, 15000);
    if (json && json.navs && typeof json.navs === 'object') return json.navs;
  } catch {}
  return null;
}

export async function fetchLatestNav(schemeCode, force = false) {
  const base = getApiBase();
  if (base) {
    try {
      const qs = force ? `&force=1&_=${Date.now()}` : '';
      const json = await fetchWithTimeout(`${base}/api/nav?code=${encodeURIComponent(schemeCode)}${qs}`, 15000);
      if (json && json.nav && !isNaN(Number(json.nav))) {
        return {
          nav: Number(json.nav),
          date: json.date || '',
          source: json.source || 'amfi',
          live: true
        };
      }
    } catch {}
  }

  const endpoints = [
    `${MFAPI_BASE}/mf/${encodeURIComponent(schemeCode)}/latest`,
    `${MFAPI_BASE}/mf/${encodeURIComponent(schemeCode)}`
  ];
  for (const url of endpoints) {
    try {
      const json = await fetchWithTimeout(url, 10000);
      const latest = json && Array.isArray(json.data) && json.data[0];
      if (latest && latest.nav && !isNaN(parseFloat(latest.nav))) {
        return {
          nav: parseFloat(latest.nav),
          date: latest.date || '',
          source: 'mfapi',
          live: true
        };
      }
    } catch {}
  }
  throw new Error('Could not fetch live NAV');
}
