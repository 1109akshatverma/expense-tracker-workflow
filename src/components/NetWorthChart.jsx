import { useState } from 'react';
import { Plus, TrendingUp } from 'lucide-react';
import { fmtINR, formatMonthLabel } from '../lib/finance.js';

function shortMonthLabel(ym) {
  const m = String(ym || '').match(/^(\d{4})-(\d{2})$/);
  if (!m) return ym;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, 1);
  return d.toLocaleString('en-IN', { month: 'short' }) + ' ' + m[1].slice(2);
}

export default function NetWorthChart({ history = [], onAddSnapshot }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newMonth, setNewMonth] = useState('2026-12');
  const [newValue, setNewValue] = useState('');

  const sorted = [...history]
    .filter(s => s && /^\d{4}-\d{2}$/.test(s.month))
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-12);

  const values = sorted.map(s => Number(s.portfolioValue) || 0);
  const latest = sorted.at(-1) || null;
  const first = sorted[0] || null;
  const prev = sorted.length >= 2 ? sorted[sorted.length - 2] : null;
  const deltaPrev = latest && prev ? (Number(latest.portfolioValue) || 0) - (Number(prev.portfolioValue) || 0) : null;
  const deltaTotal = latest && first && sorted.length >= 2
    ? (Number(latest.portfolioValue) || 0) - (Number(first.portfolioValue) || 0)
    : null;

  function handleSavePastMonth(e) {
    e.preventDefault();
    const val = Number(newValue);
    if (!/^\d{4}-\d{2}$/.test(newMonth) || !Number.isFinite(val) || val < 0) return;
    onAddSnapshot(newMonth, val);
    setNewValue('');
    setShowAdd(false);
  }

  // SVG layout
  const W = 720;
  const H = 200;
  const padL = 56;
  const padR = 24;
  const padT = 22;
  const padB = 34;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const minVal = values.length ? Math.min(...values) : 0;
  const maxVal = values.length ? Math.max(...values) : 100;
  const range = maxVal - minVal || Math.max(maxVal * 0.15, 1000);
  const yMin = Math.max(0, minVal - range * 0.18);
  const yMax = maxVal + range * 0.18;
  const ySpan = yMax - yMin || 1;

  const pts = sorted.map((s, idx) => {
    const x = sorted.length === 1 ? padL + innerW / 2 : padL + (idx / (sorted.length - 1)) * innerW;
    const y = padT + (1 - ((Number(s.portfolioValue) || 0) - yMin) / ySpan) * innerH;
    return { ...s, x, y, val: Number(s.portfolioValue) || 0 };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    pts.length > 1
      ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`
      : '';

  const activePoint = hoverIdx !== null && pts[hoverIdx] ? pts[hoverIdx] : pts.at(-1);

  return (
    <div className="frost-card rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Net Worth Trend (Monthly Snapshot)
            </h3>
            <span className="ny-badge text-[10px] font-bold px-2 py-0.5 rounded-full">
              Last {sorted.length || 0} mo
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {activePoint ? (
              <>
                {formatMonthLabel(activePoint.month)}:{' '}
                <strong className="tabular mask-money text-slate-800 dark:text-slate-100">
                  {fmtINR(activePoint.val)}
                </strong>
                {deltaPrev !== null && hoverIdx === null && (
                  <span
                    className={`ml-2 font-semibold tabular mask-money ${
                      deltaPrev >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    ({deltaPrev >= 0 ? '+' : ''}
                    {fmtINR(deltaPrev)} vs prev mo)
                  </span>
                )}
              </>
            ) : (
              'Snapshots save automatically each month as you use WealthFlow'
            )}
          </p>
        </div>

        <div className="w-full sm:w-auto flex flex-wrap items-center gap-2">
          {deltaTotal !== null && (
            <span
              className={`tabular mask-money text-xs font-bold px-2.5 py-1.5 sm:py-1 rounded-xl ${
                deltaTotal >= 0
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
              }`}
            >
              {deltaTotal >= 0 ? '+' : ''}
              {fmtINR(deltaTotal)} total
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowAdd(v => !v)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-1 px-3 py-2.5 sm:py-1.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-sky-200/80 dark:border-slate-700 text-xs font-semibold hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors"
          >
            <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            <span>Log Past Month</span>
          </button>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleSavePastMonth}
          className="rounded-2xl bg-sky-50/70 dark:bg-slate-900/60 border border-sky-200/70 dark:border-slate-700/70 p-3 flex flex-wrap items-end gap-2.5"
        >
          <div>
            <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Month</label>
            <input
              type="month"
              required
              value={newMonth}
              onChange={e => setNewMonth(e.target.value)}
              className="rounded-xl winter-input px-3 py-1.5 text-xs"
            />
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Portfolio Value (₹)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              required
              value={newValue}
              onChange={e => setNewValue(e.target.value)}
              placeholder="e.g., 250000"
              className="w-full rounded-xl winter-input px-3 py-1.5 text-xs tabular"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-1.5 rounded-xl btn-winter-primary text-white text-xs font-semibold"
          >
            Save Snapshot
          </button>
        </form>
      )}

      {pts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sky-200/80 dark:border-slate-700/80 p-8 text-center space-y-1.5">
          <TrendingUp className="w-6 h-6 text-sky-400 mx-auto" />
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Your growth curve starts this month</p>
          <p className="text-[11px] text-slate-400">
            Add holdings or click &ldquo;Log Past Month&rdquo; to backfill previous months.
          </p>
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full min-w-[320px] sm:min-w-[420px] h-48 sm:h-52 mask-money"
            onMouseLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id="nwLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="65%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
              <linearGradient id="nwAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgba(56,189,248,0.34)" />
                <stop offset="100%" stopColor="rgba(56,189,248,0.01)" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines */}
            {[0, 0.5, 1].map(frac => {
              const y = padT + frac * innerH;
              const labelVal = yMax - frac * ySpan;
              const compact =
                labelVal >= 100000
                  ? `₹${(labelVal / 100000).toFixed(1)}L`
                  : labelVal >= 1000
                    ? `₹${Math.round(labelVal / 1000)}k`
                    : `₹${Math.round(labelVal)}`;
              return (
                <g key={frac}>
                  <line
                    x1={padL}
                    x2={W - padR}
                    y1={y}
                    y2={y}
                    stroke="currentColor"
                    strokeDasharray="4 4"
                    className="text-sky-200/80 dark:text-slate-700/80"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="currentColor"
                    className="text-slate-400"
                  >
                    {compact}
                  </text>
                </g>
              );
            })}

            {areaPath && <path d={areaPath} fill="url(#nwAreaGrad)" />}
            {pts.length > 1 && (
              <path
                d={linePath}
                fill="none"
                stroke="url(#nwLineGrad)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Data dots + labels */}
            {pts.map((p, idx) => {
              const isActive = hoverIdx === idx || (hoverIdx === null && idx === pts.length - 1);
              return (
                <g
                  key={p.month}
                  onMouseEnter={() => setHoverIdx(idx)}
                  className="cursor-pointer"
                >
                  <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                  {isActive && (
                    <circle cx={p.x} cy={p.y} r="8" fill="rgba(56,189,248,0.22)" />
                  )}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isActive ? 5 : 3.5}
                    fill={idx === pts.length - 1 ? '#f59e0b' : '#0284c7'}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  <text
                    x={p.x}
                    y={H - 10}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight={isActive ? '700' : '500'}
                    fill="currentColor"
                    className={isActive ? 'text-slate-800 dark:text-white' : 'text-slate-400'}
                  >
                    {shortMonthLabel(p.month)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}
