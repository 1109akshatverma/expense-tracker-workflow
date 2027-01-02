import { Landmark, Pencil, PieChart, Plus, RefreshCw, Repeat, Sparkles, Trash2 } from 'lucide-react';
import { ALLOWED_FUNDS, fmtINR, fmtNav, getHoldingValuation } from '../lib/finance.js';

function AssetMixCard({ holdings, totalCur, mfCur, depCur, otherCur }) {
  if (totalCur <= 0) {
    return (
      <div className="flex items-center gap-5 my-auto">
        <div className="w-24 h-24 rounded-full border-[10px] border-sky-100 dark:border-slate-800 flex items-center justify-center shrink-0">
          <span className="text-[11px] font-semibold text-slate-400">0%</span>
        </div>
        <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
          <p className="font-semibold text-slate-700 dark:text-slate-200">No holdings yet</p>
          <p className="leading-snug">Add a mutual fund or FD/RD to see your live allocation chart.</p>
        </div>
      </div>
    );
  }

  const segments = [
    { label: 'Mutual Funds', val: mfCur, color: '#0284c7', dot: 'bg-sky-600' },
    { label: 'FD / RD', val: depCur, color: '#f59e0b', dot: 'bg-amber-500' },
    { label: 'Other', val: otherCur, color: '#14b8a6', dot: 'bg-teal-500' }
  ].filter(s => s.val > 0);

  const r = 38;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex items-center gap-5 my-auto">
      <div className="relative w-28 h-28 shrink-0">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeWidth="12" className="text-sky-100/90 dark:text-slate-800" />
          {segments.map(s => {
            const dash = (s.val / totalCur) * circ;
            const el = (
              <circle
                key={s.label}
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth="12"
                strokeDasharray={`${dash.toFixed(2)} ${circ.toFixed(2)}`}
                strokeDashoffset={(-offset).toFixed(2)}
                transform="rotate(-90 50 50)"
              />
            );
            offset += dash;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-medium text-slate-400">Assets</span>
          <span className="text-sm font-extrabold text-slate-900 dark:text-white tabular">{holdings.length}</span>
        </div>
      </div>
      <div className="flex-1 min-w-0 space-y-2.5">
        {segments.map(s => {
          const pct = Math.round((s.val / totalCur) * 100);
          return (
            <div key={s.label} className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-2 min-w-0">
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${s.dot}`} />
                <span className="font-medium text-slate-700 dark:text-slate-200 truncate">{s.label}</span>
              </span>
              <span className="tabular font-bold text-slate-900 dark:text-white shrink-0">{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function PortfolioTab({
  holdings,
  holdingFilter,
  setHoldingFilter,
  liveNavCache,
  navBadge,
  onRefreshNav,
  onAddMf,
  onAddFd,
  onAddOther,
  onQuickFund,
  onEditHolding,
  onDeleteHolding
}) {
  let totalInv = 0;
  let totalCur = 0;
  let totalSip = 0;
  let mfCur = 0;
  let depCur = 0;
  let otherCur = 0;

  holdings.forEach(h => {
    const v = getHoldingValuation(h);
    totalInv += v.invested;
    totalCur += v.current;
    if (h.type === 'mf') {
      mfCur += v.current;
      totalSip += Number(h.sip) || 0;
    } else if (h.type === 'deposit') {
      depCur += v.current;
      if (h.subtype === 'RD') totalSip += Number(h.amount) || 0;
    } else {
      otherCur += v.current;
    }
  });

  const pnl = totalCur - totalInv;
  const pnlPct = totalInv > 0 ? ((pnl / totalInv) * 100).toFixed(2) : '0.00';
  const filtered = holdings.filter(h => holdingFilter === 'all' || h.type === holdingFilter);

  const badgeClass =
    navBadge.tone === 'ok'
      ? 'text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-emerald-50/90 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300'
      : navBadge.tone === 'warn'
        ? 'text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-amber-50/90 dark:bg-amber-950/60 border border-amber-200/70 dark:border-amber-800/60 text-amber-700 dark:text-amber-300'
        : 'text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/75 dark:bg-slate-800/80 border border-sky-200/70 dark:border-slate-700 text-slate-600 dark:text-slate-300';

  return (
    <section className="fade-in space-y-6">
      {/* Top Bento Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 hero-winter rounded-3xl p-5 sm:p-7 flex flex-col justify-between">
          <div className="shimmer-line absolute top-0 left-0 right-0" />
          <svg
            className="snowflake-wm absolute -right-10 -bottom-10 w-52 h-52 text-sky-500 dark:text-sky-200"
            viewBox="0 0 100 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="50" y1="6" x2="50" y2="94" />
            <line x1="12" y1="28" x2="88" y2="72" />
            <line x1="12" y1="72" x2="88" y2="28" />
            <polyline points="42,16 50,24 58,16" />
            <polyline points="42,84 50,76 58,84" />
            <polyline points="20,24 27,36 16,38" />
            <polyline points="80,76 73,64 84,62" />
            <polyline points="20,76 27,64 16,62" />
            <polyline points="80,24 73,36 84,38" />
            <circle cx="50" cy="50" r="8" />
          </svg>

          <div>
            <div className="relative flex flex-wrap items-center justify-between gap-2 mb-6">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-800/75 dark:text-sky-200/80">
                  Total Portfolio Value
                </span>
                <span className={badgeClass}>{navBadge.text}</span>
              </div>
              <button
                type="button"
                onClick={onRefreshNav}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-sky-700 dark:text-sky-200 bg-white/85 dark:bg-sky-950/60 border border-sky-200/80 dark:border-sky-800/70 hover:bg-sky-50 dark:hover:bg-sky-900/60 shadow-sm transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Update Today&apos;s NAV</span>
              </button>
            </div>

            <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-300/80">Current Value</p>
                <p className="tabular text-3xl sm:text-4xl xl:text-[42px] font-extrabold tracking-tight text-slate-900 dark:text-white mt-1 leading-none">
                  {fmtINR(totalCur)}
                </p>
              </div>
              <div className="sm:border-l sm:border-sky-200/60 dark:sm:border-slate-700/60 sm:pl-6">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-300/80">Total Invested</p>
                <p className="tabular text-2xl font-bold text-slate-700 dark:text-slate-200 mt-1.5">
                  {fmtINR(totalInv)}
                </p>
              </div>
              <div className="sm:border-l sm:border-sky-200/60 dark:sm:border-slate-700/60 sm:pl-6">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-300/80">Total P&amp;L</p>
                <p
                  className={`tabular text-xl sm:text-2xl font-bold mt-1.5 ${
                    pnl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {pnl >= 0 ? '+' : ''}
                  {fmtINR(pnl)} ({pnl >= 0 ? '+' : ''}
                  {pnlPct}%)
                </p>
              </div>
            </div>
          </div>

          <div className="relative flex flex-wrap items-center justify-between gap-3 mt-7 pt-5 border-t border-sky-200/70 dark:border-slate-700/60">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onAddMf}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl btn-winter-primary text-white text-xs sm:text-sm font-semibold"
              >
                <Plus className="w-4 h-4" /> Add Mutual Fund
              </button>
              <button
                type="button"
                onClick={onAddFd}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-sky-50 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-semibold shadow-sm transition-colors"
              >
                <Landmark className="w-4 h-4" /> Add FD / RD
              </button>
              <button
                type="button"
                onClick={onAddOther}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/75 dark:bg-slate-800/70 border border-sky-200/80 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold transition-colors"
              >
                + Other
              </button>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/65 dark:bg-slate-900/50 border border-sky-200/60 dark:border-slate-700/60">
              <Repeat className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300" />
              <p className="tabular text-xs font-semibold text-slate-700 dark:text-slate-200">
                Monthly SIP / RD: {fmtINR(totalSip)}
              </p>
            </div>
          </div>
        </div>

        <div className="xl:col-span-4 frost-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Asset Mix</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Live allocation breakdown</p>
            </div>
            <span className="p-2 rounded-xl bg-sky-100/80 dark:bg-slate-800/80 text-sky-700 dark:text-sky-300">
              <PieChart className="w-4 h-4" />
            </span>
          </div>
          <AssetMixCard holdings={holdings} totalCur={totalCur} mfCur={mfCur} depCur={depCur} otherCur={otherCur} />
        </div>
      </div>

      {/* 5 Coin Funds Strip */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Your 5 Coin Funds</h2>
            <span className="ny-badge text-[10px] font-bold px-2 py-0.5 rounded-full">Direct Growth</span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
            Tap any fund card to record a SIP or update its NAV
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
          {ALLOWED_FUNDS.map(f => {
            const cached = liveNavCache[f.schemeCode];
            const held = holdings.find(h => h.type === 'mf' && h.schemeCode === f.schemeCode);
            const navVal = cached ? cached.nav : held?.nav || f.fallbackNav;
            const navDate = (cached && cached.date) || (held && held.navDate) || f.fallbackDate || 'Saved';
            const shortName = f.name.replace(/\s+Fund$/i, '');
            return (
              <button
                key={f.schemeCode}
                type="button"
                onClick={() => onQuickFund(f.schemeCode)}
                className="text-left frost-card holding-card rounded-2xl p-3.5 flex flex-col justify-between gap-2.5 w-full group"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-snug line-clamp-2">
                    {shortName}
                  </p>
                  {held ? (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 shrink-0">
                      Held
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold text-sky-600 dark:text-sky-300 opacity-80 group-hover:opacity-100 shrink-0">
                      + Add
                    </span>
                  )}
                </div>
                <div className="flex items-end justify-between gap-2 pt-1 border-t border-sky-100/80 dark:border-slate-800/80">
                  <div>
                    <p className="tabular text-sm font-extrabold text-slate-900 dark:text-white leading-none">
                      {fmtNav(navVal)}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">{navDate}</p>
                  </div>
                  <span className="w-6 h-6 rounded-lg bg-sky-100/80 dark:bg-slate-800/80 flex items-center justify-center text-sky-600 dark:text-sky-300 group-hover:bg-sky-600 group-hover:text-white transition-colors shrink-0">
                    {held ? <Pencil className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Holdings Filter & Grid */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Your Holdings</h2>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { key: 'all', label: 'All' },
                { key: 'mf', label: 'Mutual Funds' },
                { key: 'deposit', label: 'FD / RD' },
                { key: 'other', label: 'Other' }
              ].map(p => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setHoldingFilter(p.key)}
                  className={
                    holdingFilter === p.key
                      ? 'px-3.5 py-1.5 rounded-xl text-xs font-semibold btn-winter-primary text-white transition-all'
                      : 'px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white/75 dark:bg-slate-900/65 text-slate-600 dark:text-slate-300 border border-sky-200/70 dark:border-slate-700/70 hover:bg-sky-50/90 dark:hover:bg-slate-800/80 transition-all'
                  }
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {filtered.length} holding{filtered.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
          {filtered.length === 0 ? (
            <div className="md:col-span-2 2xl:col-span-3 frost-card rounded-3xl p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-sky-100/90 dark:bg-slate-800/90 text-sky-600 dark:text-sky-300 flex items-center justify-center mx-auto">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {holdingFilter === 'all' ? 'Ready to build your 2027 portfolio' : 'No holdings in this category yet'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                  Tap any of the 5 Coin fund cards above, or add a Fixed Deposit / Recurring Deposit to watch everything update automatically.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
                <button
                  type="button"
                  onClick={onAddMf}
                  className="px-4 py-2 rounded-xl btn-winter-primary text-white text-xs font-semibold"
                >
                  + Add Mutual Fund
                </button>
                <button
                  type="button"
                  onClick={onAddFd}
                  className="px-4 py-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-sky-200/80 dark:border-slate-700 text-xs font-semibold"
                >
                  + Add FD / RD
                </button>
              </div>
            </div>
          ) : (
            filtered.map(h => {
              const v = getHoldingValuation(h);
              const gain = v.current - v.invested;
              const pct = v.invested > 0 ? ((gain / v.invested) * 100).toFixed(2) : '0.00';
              const isPos = gain >= 0;

              let accentBar = 'bg-sky-400';
              let subline = '';
              let badgeNode = null;

              if (h.type === 'mf') {
                accentBar = 'bg-gradient-to-b from-sky-400 to-blue-600';
                const entryCount = Array.isArray(h.entries) ? h.entries.length : 0;
                const avgNav = Number(h.units) > 0 ? Number(h.invested) / Number(h.units) : 0;
                subline = `${Number(h.units).toLocaleString('en-IN', { maximumFractionDigits: 4 })} units • Avg ${fmtNav(avgNav)} • NAV ${fmtNav(h.nav)}${Number(h.sip) > 0 ? ' • SIP ' + fmtINR(h.sip) + '/mo' : ''}`;
                badgeNode = (
                  <>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-sky-100/85 dark:bg-sky-950/70 border border-sky-200/70 dark:border-sky-800/60 text-sky-800 dark:text-sky-200">
                      {h.platform || 'Zerodha Coin'}
                    </span>
                    {entryCount > 0 && (
                      <span className="ny-badge text-[10px] font-bold px-2 py-0.5 rounded-md">
                        {entryCount} entr{entryCount === 1 ? 'y' : 'ies'}
                        {h.xirr !== null && h.xirr !== undefined && Number.isFinite(Number(h.xirr))
                          ? ` • XIRR ${Number(h.xirr) >= 0 ? '+' : ''}${Number(h.xirr).toFixed(1)}%`
                          : ''}
                      </span>
                    )}
                  </>
                );
              } else if (h.type === 'deposit') {
                accentBar = 'bg-gradient-to-b from-amber-300 to-amber-500';
                subline = `${v.depositInfo.detail} • Maturity ${fmtINR(v.depositInfo.maturityVal)}`;
                badgeNode = (
                  <span className="ny-badge text-[11px] font-semibold px-2 py-0.5 rounded-md">
                    {h.subtype} • Auto-accruing
                  </span>
                );
              } else {
                accentBar = 'bg-gradient-to-b from-teal-400 to-cyan-600';
                subline = 'Manual valuation';
                badgeNode = (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                    {h.platform || 'Other'}
                  </span>
                );
              }

              return (
                <div key={h.id} className="relative overflow-hidden frost-card holding-card rounded-2xl p-4 sm:p-5">
                  <div className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${accentBar}`} />
                  <div className="pl-2 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">{badgeNode}</div>
                      <h4 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white leading-snug">
                        {h.name}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular">{subline}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditHolding(h)}
                        aria-label="Edit holding"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-sky-600 dark:hover:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/60 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteHolding(h.id)}
                        aria-label="Delete holding"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="pl-2 grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-sky-100/90 dark:border-slate-800/80 text-xs tabular">
                    <div>
                      <p className="text-slate-400">Invested</p>
                      <p className="font-semibold text-slate-700 dark:text-slate-200 mt-0.5">{fmtINR(v.invested)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Current</p>
                      <p className="font-bold text-slate-900 dark:text-white mt-0.5">{fmtINR(v.current)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400">P&amp;L</p>
                      <p
                        className={`font-bold mt-0.5 ${
                          isPos ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isPos ? '+' : ''}
                        {fmtINR(gain)} ({isPos ? '+' : ''}
                        {pct}%)
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
