import { useState } from 'react';
import { BarChart3, Mic, Pencil, PlusCircle, Trash2 } from 'lucide-react';
import PendingReviewCard from './PendingReviewCard.jsx';
import {
  EXPENSE_CATEGORIES,
  filterByMonth,
  fmtINR,
  formatMonthLabel,
  getTodayIsoLocal
} from '../lib/finance.js';

export default function ExpensesTab({
  expenses,
  pendingExpenses,
  pendingLoading,
  monthlyBudget,
  monthOptions,
  selectedMonth,
  setSelectedMonth,
  onAddExpense,
  onDeleteExpense,
  onRefreshPending,
  onApprovePending,
  onApproveAllPending,
  onDiscardPending,
  onOpenAutomation,
  onEditBudget,
  titleInputRef
}) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [date, setDate] = useState(getTodayIsoLocal());
  const [catFilter, setCatFilter] = useState('all');

  const mExp = filterByMonth(expenses, selectedMonth);
  const total = mExp.reduce((s, e) => s + Number(e.amount || 0), 0);
  const budget = Number(monthlyBudget) || 1;
  const pct = Math.min(100, Math.round((total / budget) * 100));
  const left = budget - total;

  const byCat = {};
  mExp.forEach(e => {
    byCat[e.category] = (byCat[e.category] || 0) + Number(e.amount || 0);
  });
  const sortedCats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);

  const visible = mExp
    .filter(e => catFilter === 'all' || e.category === catFilter)
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  function handleSubmit(e) {
    e.preventDefault();
    const cleanTitle = title.trim();
    const numAmt = Number(amount) || 0;
    const finalDate = date || getTodayIsoLocal();
    if (!cleanTitle || numAmt <= 0) return;

    onAddExpense({
      id: 'e-' + Date.now(),
      title: cleanTitle,
      amount: numAmt,
      category,
      date: finalDate
    });

    if (catFilter !== 'all' && catFilter !== category) {
      setCatFilter('all');
    }
    setTitle('');
    setAmount('');
  }

  return (
    <section className="fade-in space-y-6">
      <PendingReviewCard
        pending={pendingExpenses}
        loading={pendingLoading}
        onRefresh={onRefreshPending}
        onApprove={onApprovePending}
        onApproveAll={onApproveAllPending}
        onDiscard={onDiscardPending}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Monthly Budget Card */}
        <div className="xl:col-span-5 frost-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-sky-800/70 dark:text-sky-200/75">
                Monthly Expenditure
              </p>
              <p className="tabular text-3xl sm:text-4xl font-extrabold mt-1">{fmtINR(total)}</p>
            </div>
            <select
              aria-label="Select month"
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
              className="winter-input rounded-xl px-3 py-2 text-xs sm:text-sm font-medium"
            >
              {monthOptions.map(ym => (
                <option key={ym} value={ym}>
                  {formatMonthLabel(ym)}
                </option>
              ))}
              <option value="all">All Months</option>
            </select>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                {mExp.length} entr{mExp.length === 1 ? 'y' : 'ies'}
              </span>
              <button
                type="button"
                onClick={onEditBudget}
                className="px-3 py-1.5 rounded-xl bg-white/75 dark:bg-slate-800/75 border border-sky-200/80 dark:border-slate-700 text-xs font-semibold hover:bg-white dark:hover:bg-slate-800 transition-colors tabular inline-flex items-center gap-1.5"
              >
                <Pencil className="w-3 h-3" />
                Budget: <span>{fmtINR(budget)}</span>
              </button>
            </div>
            <div className="w-full h-3 bg-sky-100/90 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  pct >= 100 ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {left >= 0
                ? `${fmtINR(left)} remaining in your monthly budget (${pct}% used)`
                : `${fmtINR(Math.abs(left))} over your monthly budget`}
            </p>
          </div>
        </div>

        {/* Add Expense Form */}
        <form onSubmit={handleSubmit} className="xl:col-span-7 frost-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Add an Expense</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Quickly log spending to keep your budget on track
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenAutomation}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold text-sky-800 dark:text-sky-200 bg-sky-100/80 dark:bg-sky-950/60 border border-sky-200/80 dark:border-sky-800/60 hover:bg-sky-200/70 dark:hover:bg-sky-900/70 transition-colors"
              >
                <Mic className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300" />
                <span>Automate with Siri</span>
              </button>
              <span className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-500">
                <PlusCircle className="w-4 h-4" />
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            <div className="sm:col-span-2 lg:col-span-6">
              <label htmlFor="expTitle" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Description
              </label>
              <input
                ref={titleInputRef}
                id="expTitle"
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g., Groceries, Rent, Coffee"
                className="w-full rounded-xl winter-input px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="lg:col-span-3">
              <label htmlFor="expAmount" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Amount (₹)
              </label>
              <input
                id="expAmount"
                type="number"
                min="1"
                step="any"
                required
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="e.g., 1200"
                className="w-full rounded-xl winter-input px-3 py-2.5 text-sm tabular"
              />
            </div>
            <div className="lg:col-span-3">
              <label htmlFor="expDate" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Date
              </label>
              <input
                id="expDate"
                type="date"
                required
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full rounded-xl winter-input px-2.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-8">
              <label htmlFor="expCategory" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Category
              </label>
              <select
                id="expCategory"
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full rounded-xl winter-input px-3 py-2.5 text-sm"
              >
                {EXPENSE_CATEGORIES.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-4 flex items-end">
              <button
                type="submit"
                className="w-full rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold py-2.5 px-4 shadow-sm transition-colors"
              >
                + Add Expense
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Expense History */}
        <div className="xl:col-span-8 frost-card rounded-3xl overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-sky-200/60 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-slate-900 dark:text-white">Expense History</span>
            <select
              aria-label="Filter category"
              value={catFilter}
              onChange={e => setCatFilter(e.target.value)}
              className="winter-input text-xs rounded-xl px-3 py-1.5 font-medium"
            >
              <option value="all">All Categories</option>
              {EXPENSE_CATEGORIES.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="divide-y divide-sky-100/90 dark:divide-slate-800/80 px-5 sm:px-6">
            {visible.length === 0 ? (
              expenses.length > 0 && selectedMonth !== 'all' && mExp.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  No expenses in {formatMonthLabel(selectedMonth)}. You have {expenses.length} expense
                  {expenses.length === 1 ? '' : 's'} in other months — pick a month above or select{' '}
                  <button
                    type="button"
                    onClick={() => setSelectedMonth('all')}
                    className="underline font-semibold text-sky-600 dark:text-sky-300"
                  >
                    All Months
                  </button>
                  .
                </p>
              ) : mExp.length > 0 && catFilter !== 'all' ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  No expenses in &quot;{catFilter}&quot; for this period.
                </p>
              ) : (
                <p className="text-xs text-slate-400 py-8 text-center">
                  No expenses recorded yet. Use the form above to add one.
                </p>
              )
            ) : (
              visible.map(e => (
                <div key={e.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{e.title}</p>
                      {e.source && e.source !== 'web' && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-sky-100/85 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 uppercase">
                          {e.source}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {e.category} • {e.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="tabular text-sm font-bold text-rose-600 dark:text-rose-400">
                      -{fmtINR(e.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(e.id)}
                      aria-label="Delete expense"
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="xl:col-span-4 frost-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">By Category</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Where your money went</p>
            </div>
            <span className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-300">
              <BarChart3 className="w-4 h-4" />
            </span>
          </div>
          <div className="space-y-3.5">
            {sortedCats.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                Your category breakdown will appear here once you log expenses.
              </p>
            ) : (
              sortedCats.map(([cat, amt]) => {
                const catPct = total > 0 ? Math.round((amt / total) * 100) : 0;
                return (
                  <div key={cat} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200 truncate">{cat}</span>
                      <span className="tabular font-bold text-slate-900 dark:text-white shrink-0">
                        {fmtINR(amt)} <span className="font-normal text-slate-400">({catPct}%)</span>
                      </span>
                    </div>
                    <div className="w-full h-2 bg-sky-100/90 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-500 to-rose-400"
                        style={{ width: `${catPct}%` }}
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
