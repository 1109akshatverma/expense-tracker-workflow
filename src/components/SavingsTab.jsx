import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  FileSpreadsheet,
  Layers,
  PiggyBank,
  Trash2,
  WalletCards
} from 'lucide-react';
import NetWorthChart from './NetWorthChart.jsx';
import {
  filterByMonth,
  fmtINR,
  formatMonthLabel,
  getHoldingValuation,
  getTodayIsoLocal
} from '../lib/finance.js';

export default function SavingsTab({
  holdings,
  expenses,
  incomes,
  netWorthHistory,
  monthOptions,
  selectedMonth,
  setSelectedMonth,
  onAddIncome,
  onDeleteIncome,
  onAddSnapshot,
  onOpenReport
}) {
  const [source, setSource] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayIsoLocal());

  const mInc = filterByMonth(incomes, selectedMonth)
    .slice()
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const mExp = filterByMonth(expenses, selectedMonth);

  const incTotal = mInc.reduce((s, i) => s + Number(i.amount || 0), 0);
  const expTotal = mExp.reduce((s, e) => s + Number(e.amount || 0), 0);
  const net = incTotal - expTotal;
  const rate = incTotal > 0 ? ((net / incTotal) * 100).toFixed(1) : '0.0';

  const byPlatform = {};
  let totalCur = 0;
  holdings.forEach(h => {
    const val = getHoldingValuation(h).current;
    totalCur += val;
    const p = h.platform || (h.type === 'deposit' ? h.name : 'Other');
    byPlatform[p] = (byPlatform[p] || 0) + val;
  });
  const sortedPlatforms = Object.entries(byPlatform).sort((a, b) => b[1] - a[1]);

  function handleSubmit(e) {
    e.preventDefault();
    const cleanSrc = source.trim();
    const numAmt = Number(amount) || 0;
    const finalDate = date || getTodayIsoLocal();
    if (!cleanSrc || numAmt <= 0) return;

    onAddIncome({
      id: 'i-' + Date.now(),
      source: cleanSrc,
      amount: numAmt,
      date: finalDate
    });
    setSource('');
    setAmount('');
  }

  return (
    <section className="fade-in space-y-6">
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Showing summary for</p>
          <p className="text-base sm:text-sm font-bold text-slate-900 dark:text-white">{formatMonthLabel(selectedMonth)}</p>
        </div>
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
          <select
            aria-label="Select savings month"
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
            className="winter-input rounded-xl px-3.5 py-2.5 sm:py-2 text-xs sm:text-sm font-medium w-full sm:w-auto"
          >
            {monthOptions.map(ym => (
              <option key={ym} value={ym}>
                {formatMonthLabel(ym)}
              </option>
            ))}
            <option value="all">All Months</option>
          </select>
          <button
            type="button"
            onClick={onOpenReport}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-sky-200/80 dark:border-slate-700 text-xs font-semibold hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-sky-600 dark:text-sky-300" />
            <span>Report &amp; CSV</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="frost-card rounded-3xl p-5 sm:p-6 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Monthly Income</p>
            <p className="tabular mask-money text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1.5">
              {fmtINR(incTotal)}
            </p>
          </div>
          <span className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <ArrowDownLeft className="w-5 h-5" />
          </span>
        </div>
        <div className="frost-card rounded-3xl p-5 sm:p-6 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Monthly Expenses</p>
            <p className="tabular mask-money text-3xl font-extrabold text-rose-600 dark:text-rose-400 mt-1.5">
              {fmtINR(expTotal)}
            </p>
          </div>
          <span className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
            <ArrowUpRight className="w-5 h-5" />
          </span>
        </div>
        <div className="hero-winter rounded-3xl p-5 sm:p-6 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-800/75 dark:text-sky-200/80">
              Net Monthly Savings
            </p>
            <p className="tabular mask-money text-3xl font-extrabold text-sky-800 dark:text-sky-200 mt-1.5">
              {fmtINR(net)}
            </p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-300/80 mt-1 tabular">
              {rate}% savings rate
            </p>
          </div>
          <span className="p-2.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 text-sky-700 dark:text-sky-300 border border-sky-200/60 dark:border-slate-700/60">
            <PiggyBank className="w-5 h-5" />
          </span>
        </div>
      </div>

      <NetWorthChart history={netWorthHistory} onAddSnapshot={onAddSnapshot} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 space-y-5">
          <form onSubmit={handleSubmit} className="frost-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Add Monthly Income</h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Salary, dividends, freelance payouts &amp; more
                </p>
              </div>
              <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                <WalletCards className="w-4 h-4" />
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-5">
                <label htmlFor="incSource" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Source
                </label>
                <input
                  id="incSource"
                  type="text"
                  required
                  value={source}
                  onChange={e => setSource(e.target.value)}
                  placeholder="e.g., Salary, Freelance"
                  className="w-full rounded-xl winter-input px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="incAmount" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Amount (₹)
                </label>
                <input
                  id="incAmount"
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="e.g., 75000"
                  className="w-full rounded-xl winter-input px-3 py-2.5 text-sm tabular"
                />
              </div>
              <div className="sm:col-span-4">
                <label htmlFor="incDate" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Date
                </label>
                <input
                  id="incDate"
                  type="date"
                  required
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full rounded-xl winter-input px-2.5 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-12 flex justify-end">
                <button
                  type="submit"
                  className="w-full sm:w-auto rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold py-2.5 px-6 shadow-sm transition-colors"
                >
                  + Add Income
                </button>
              </div>
            </div>
          </form>

          <div className="frost-card rounded-3xl p-5 sm:p-6">
            <h3 className="text-sm font-bold mb-3">Income Entries</h3>
            <div className="divide-y divide-sky-100/90 dark:divide-slate-800/80">
              {mInc.length === 0 ? (
                incomes.length > 0 && selectedMonth !== 'all' ? (
                  <p className="text-xs text-slate-400 py-6 text-center">
                    No income entries in {formatMonthLabel(selectedMonth)}. You have {incomes.length} entr
                    {incomes.length === 1 ? 'y' : 'ies'} in other months — pick a month above or view{' '}
                    <button
                      type="button"
                      onClick={() => setSelectedMonth('all')}
                      className="underline font-semibold text-sky-600 dark:text-sky-300"
                    >
                      All Months
                    </button>
                    .
                  </p>
                ) : (
                  <p className="text-xs text-slate-400 py-4 text-center">No income entries yet.</p>
                )
              ) : (
                mInc.map(i => (
                  <div key={i.id} className="py-3.5 sm:py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[15px] sm:text-sm font-semibold truncate">{i.source}</p>
                      <p className="text-xs text-slate-400">{i.date}</p>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                      <span className="tabular mask-money text-[15px] sm:text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        +{fmtINR(i.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteIncome(i.id)}
                        aria-label="Delete income"
                        className="p-2.5 sm:p-1 rounded-xl sm:rounded-none text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-[18px] h-[18px] sm:w-3.5 sm:h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="xl:col-span-5 frost-card rounded-3xl p-5 sm:p-6 h-fit">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold">Where Your Money Is Parked</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Across platforms &amp; deposits</p>
            </div>
            <span className="p-2 rounded-xl bg-sky-100/80 dark:bg-slate-800/80 text-sky-700 dark:text-sky-300">
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <div className="space-y-4">
            {sortedPlatforms.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                Add mutual funds or FD/RD to see breakdown.
              </p>
            ) : (
              sortedPlatforms.map(([p, val]) => {
                const pct = totalCur > 0 ? Math.round((val / totalCur) * 100) : 0;
                return (
                  <div key={p} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">{p}</span>
                      <span className="tabular font-bold">
                        <span className="mask-money">{fmtINR(val)}</span>{' '}
                        <span className="font-normal text-slate-400">({pct}%)</span>
                      </span>
                    </div>
                    <div className="w-full h-2 bg-sky-100/90 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-500 via-blue-600 to-amber-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
