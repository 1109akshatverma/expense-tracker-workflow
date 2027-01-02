import { Download, Printer, X } from 'lucide-react';
import { filterByMonth, fmtINR, formatMonthLabel, getHoldingValuation } from '../lib/finance.js';
import { exportExpensesCsv, exportHoldingsCsv, exportIncomesCsv } from '../lib/reports.js';

export default function MonthlyReportModal({
  open,
  onClose,
  selectedMonth,
  expenses,
  incomes,
  holdings,
  netWorthHistory = [],
  toast
}) {
  if (!open) return null;

  const mExp = filterByMonth(expenses, selectedMonth);
  const mInc = filterByMonth(incomes, selectedMonth);
  const totalExp = mExp.reduce((s, e) => s + Number(e.amount || 0), 0);
  const totalInc = mInc.reduce((s, i) => s + Number(i.amount || 0), 0);
  const netSavings = totalInc - totalExp;
  const savingsRate = totalInc > 0 ? ((netSavings / totalInc) * 100).toFixed(1) : '0.0';

  const byCat = {};
  mExp.forEach(e => {
    byCat[e.category] = (byCat[e.category] || 0) + Number(e.amount || 0);
  });
  const topCats = Object.entries(byCat)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const largestExp = [...mExp].sort((a, b) => Number(b.amount || 0) - Number(a.amount || 0))[0] || null;
  const portfolioTotal = holdings.reduce((s, h) => s + getHoldingValuation(h).current, 0);

  const sortedHist = [...netWorthHistory].sort((a, b) => (a.month || '').localeCompare(b.month || ''));
  const targetSnap = selectedMonth === 'all' ? sortedHist.at(-1) : sortedHist.find(x => x.month === selectedMonth) || sortedHist.at(-1);
  const targetIdx = targetSnap ? sortedHist.indexOf(targetSnap) : -1;
  const prevSnap = targetIdx > 0 ? sortedHist[targetIdx - 1] : null;
  const nwChange = targetSnap && prevSnap ? Number(targetSnap.portfolioValue || 0) - Number(prevSnap.portfolioValue || 0) : null;

  const labelSlug = selectedMonth === 'all' ? 'all-months' : selectedMonth;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-md p-0 sm:p-4 print:static print:block print:bg-white print:backdrop-blur-none print:p-0">
      <div className="frost-modal sheet-slide-up print-only-report rounded-t-3xl sm:rounded-3xl max-w-2xl w-full p-5 sm:p-7 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:pb-7 space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 border-b border-sky-200/70 dark:border-slate-700/70 pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-sky-700 dark:text-sky-300">
              WealthFlow • Money Snapshot
            </p>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {formatMonthLabel(selectedMonth)} Report
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Generated {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl btn-winter-primary text-white text-xs font-semibold"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close report"
              className="p-2.5 sm:p-1.5 rounded-xl sm:rounded-lg text-slate-400 hover:bg-sky-100/80 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>

        {/* Summary KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-emerald-50/75 dark:bg-emerald-950/35 border border-emerald-200/70 dark:border-emerald-800/50 p-3.5">
            <p className="text-[10px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">Income</p>
            <p className="tabular mask-money text-lg font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">
              {fmtINR(totalInc)}
            </p>
          </div>
          <div className="rounded-2xl bg-rose-50/75 dark:bg-rose-950/35 border border-rose-200/70 dark:border-rose-800/50 p-3.5">
            <p className="text-[10px] font-semibold uppercase text-rose-700 dark:text-rose-300">Expenses</p>
            <p className="tabular mask-money text-lg font-extrabold text-rose-700 dark:text-rose-300 mt-1">
              {fmtINR(totalExp)}
            </p>
          </div>
          <div className="rounded-2xl bg-sky-50/85 dark:bg-sky-950/45 border border-sky-200/70 dark:border-sky-800/50 p-3.5">
            <p className="text-[10px] font-semibold uppercase text-sky-700 dark:text-sky-300">Net Savings</p>
            <p className="tabular mask-money text-lg font-extrabold text-sky-800 dark:text-sky-200 mt-1">
              {fmtINR(netSavings)}
            </p>
          </div>
          <div className="rounded-2xl bg-amber-50/85 dark:bg-amber-950/35 border border-amber-200/70 dark:border-amber-800/50 p-3.5">
            <p className="text-[10px] font-semibold uppercase text-amber-800 dark:text-amber-300">Savings Rate</p>
            <p className="tabular text-lg font-extrabold text-amber-800 dark:text-amber-200 mt-1">
              {savingsRate}%
            </p>
          </div>
        </div>

        {/* Top 3 Categories & Portfolio Snapshot */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white/75 dark:bg-slate-900/55 border border-sky-200/70 dark:border-slate-700/70 p-4 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Top 3 Spending Categories
            </h4>
            {topCats.length === 0 ? (
              <p className="text-xs text-slate-400">No expenses logged for this period.</p>
            ) : (
              topCats.map(([cat, amt], idx) => {
                const pct = totalExp > 0 ? Math.round((amt / totalExp) * 100) : 0;
                return (
                  <div key={cat} className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                      {idx + 1}. {cat}
                    </span>
                    <span className="tabular mask-money font-bold shrink-0">
                      {fmtINR(amt)} <span className="font-normal text-slate-400">({pct}%)</span>
                    </span>
                  </div>
                );
              })
            )}
          </div>

          <div className="rounded-2xl bg-white/75 dark:bg-slate-900/55 border border-sky-200/70 dark:border-slate-700/70 p-4 space-y-2.5 text-xs">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Portfolio &amp; Highlights
            </h4>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Total Portfolio Value</span>
              <span className="tabular mask-money font-bold text-slate-900 dark:text-white">{fmtINR(portfolioTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Portfolio Change vs Prev Month</span>
              <span
                className={`tabular mask-money font-bold ${
                  nwChange === null
                    ? 'text-slate-400'
                    : nwChange >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {nwChange === null ? 'First month logged' : `${nwChange >= 0 ? '+' : ''}${fmtINR(nwChange)}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Transactions Logged</span>
              <span className="tabular font-semibold">{mExp.length} exp / {mInc.length} inc</span>
            </div>
            {largestExp && (
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400 shrink-0">Largest Expense</span>
                <span className="tabular font-semibold truncate text-right">
                  {largestExp.title} (<span className="mask-money">{fmtINR(largestExp.amount)}</span>)
                </span>
              </div>
            )}
          </div>
        </div>

        {/* One-Click CSV Exports */}
        <div className="pt-3 border-t border-sky-200/60 dark:border-slate-800/80 space-y-2 no-print">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            One-Click CSV / Excel Downloads (UTF-8)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                exportExpensesCsv(mExp, labelSlug);
                toast?.(`Exported ${mExp.length} expenses to CSV`);
              }}
              className="py-2.5 px-3 rounded-xl bg-white dark:bg-slate-800 border border-sky-200/80 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-rose-500" />
              Expenses CSV
            </button>
            <button
              type="button"
              onClick={() => {
                exportIncomesCsv(mInc, labelSlug);
                toast?.(`Exported ${mInc.length} income entries to CSV`);
              }}
              className="py-2.5 px-3 rounded-xl bg-white dark:bg-slate-800 border border-sky-200/80 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-emerald-500" />
              Income CSV
            </button>
            <button
              type="button"
              onClick={() => {
                exportHoldingsCsv(holdings);
                toast?.(`Exported ${holdings.length} holdings to CSV`);
              }}
              className="py-2.5 px-3 rounded-xl bg-white dark:bg-slate-800 border border-sky-200/80 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-sky-500" />
              Holdings CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
