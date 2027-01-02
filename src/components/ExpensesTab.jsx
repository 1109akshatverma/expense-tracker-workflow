import { useState } from 'react';
import {
  BarChart3,
  Check,
  FileSpreadsheet,
  Mic,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
  X
} from 'lucide-react';
import PendingReviewCard from './PendingReviewCard.jsx';
import RecurringBillsCard from './RecurringBillsCard.jsx';
import {
  EXPENSE_CATEGORIES,
  filterByMonth,
  fmtINR,
  formatMonthLabel,
  getTodayIsoLocal
} from '../lib/finance.js';

function ExpenseHistoryRow({ e, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(e.title || '');
  const [amount, setAmount] = useState(String(e.amount || ''));
  const [category, setCategory] = useState(
    EXPENSE_CATEGORIES.includes(e.category) ? e.category : 'Other'
  );
  const [date, setDate] = useState(e.date || getTodayIsoLocal());

  function startEdit() {
    setTitle(e.title || '');
    setAmount(String(e.amount || ''));
    setCategory(EXPENSE_CATEGORIES.includes(e.category) ? e.category : 'Other');
    setDate(e.date || getTodayIsoLocal());
    setEditing(true);
  }

  function saveEdit(ev) {
    ev.preventDefault();
    const cleanTitle = title.trim();
    const numAmt = Number(amount) || 0;
    if (!cleanTitle || numAmt <= 0) return;
    onUpdate({
      ...e,
      title: cleanTitle,
      amount: numAmt,
      category,
      date: date || e.date
    });
    setEditing(false);
  }

  if (editing) {
    return (
      <form onSubmit={saveEdit} className="py-3 space-y-2">
        <div className="grid grid-cols-2 sm:grid-cols-12 gap-2">
          <input
            type="text"
            required
            value={title}
            onChange={ev => setTitle(ev.target.value)}
            placeholder="Description"
            className="col-span-2 sm:col-span-4 rounded-xl winter-input px-3 py-1.5 text-xs sm:text-sm"
          />
          <input
            type="number"
            min="1"
            step="any"
            required
            value={amount}
            onChange={ev => setAmount(ev.target.value)}
            className="col-span-1 sm:col-span-2 rounded-xl winter-input px-2.5 py-1.5 text-xs sm:text-sm tabular"
          />
          <select
            value={category}
            onChange={ev => setCategory(ev.target.value)}
            className="col-span-1 sm:col-span-3 rounded-xl winter-input px-2 py-1.5 text-xs"
          >
            {EXPENSE_CATEGORIES.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="date"
            required
            value={date}
            onChange={ev => setDate(ev.target.value)}
            className="col-span-2 sm:col-span-3 rounded-xl winter-input px-2 py-1.5 text-xs"
          />
        </div>
        <div className="flex justify-end gap-1.5">
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-500 hover:bg-sky-100/70 dark:hover:bg-slate-800"
          >
            <X className="w-3 h-3" /> Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Check className="w-3 h-3" /> Save
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="py-4 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <p className="text-[15px] sm:text-sm font-semibold text-slate-900 dark:text-white break-words sm:truncate">{e.title}</p>
          {e.source && e.source !== 'web' && (
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-sky-100/85 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 uppercase">
              {e.source}
            </span>
          )}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          {e.category} • {e.date}
        </p>
      </div>
      <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-1.5 shrink-0 pt-1 sm:pt-0">
        <span className="tabular mask-money text-base sm:text-sm font-bold text-rose-600 dark:text-rose-400 sm:mr-1">
          -{fmtINR(e.amount)}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={startEdit}
            aria-label="Edit expense"
            className="p-2.5 sm:p-1.5 rounded-xl sm:rounded-lg text-slate-400 hover:text-sky-600 dark:hover:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/60"
          >
            <Pencil className="w-[18px] h-[18px] sm:w-3.5 sm:h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(e.id)}
            aria-label="Delete expense"
            className="p-2.5 sm:p-1.5 rounded-xl sm:rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
          >
            <Trash2 className="w-[18px] h-[18px] sm:w-3.5 sm:h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ExpensesTab({
  expenses,
  pendingExpenses,
  pendingLoading,
  recurringItems,
  monthlyBudget,
  monthOptions,
  selectedMonth,
  setSelectedMonth,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
  onRefreshPending,
  onApprovePending,
  onApproveAllPending,
  onDiscardPending,
  onAddRecurring,
  onToggleRecurring,
  onQueueRecurring,
  onDeleteRecurring,
  onOpenAutomation,
  onOpenReport,
  onEditBudget,
  titleInputRef
}) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [date, setDate] = useState(getTodayIsoLocal());
  const [catFilter, setCatFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'highest' | 'lowest'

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

  const q = searchQuery.trim().toLowerCase();
  const visible = mExp
    .filter(e => catFilter === 'all' || e.category === catFilter)
    .filter(e => {
      if (!q) return true;
      return (
        String(e.title || '').toLowerCase().includes(q) ||
        String(e.category || '').toLowerCase().includes(q) ||
        String(e.source || '').toLowerCase().includes(q) ||
        String(e.date || '').includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'oldest') return (a.date || '').localeCompare(b.date || '');
      if (sortBy === 'highest') return Number(b.amount || 0) - Number(a.amount || 0);
      if (sortBy === 'lowest') return Number(a.amount || 0) - Number(b.amount || 0);
      return (b.date || '').localeCompare(a.date || '');
    });

  const visibleSum = visible.reduce((s, e) => s + Number(e.amount || 0), 0);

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
              <p className="tabular mask-money text-3xl sm:text-4xl font-extrabold mt-1">{fmtINR(total)}</p>
            </div>
            <div className="w-full sm:w-auto grid grid-cols-2 sm:flex sm:items-center gap-2">
              <select
                aria-label="Select month"
                value={selectedMonth}
                onChange={e => setSelectedMonth(e.target.value)}
                className="winter-input rounded-xl px-3 py-2.5 sm:py-2 text-xs sm:text-sm font-medium w-full sm:w-auto"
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
                title="Monthly Report & CSV Export"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-sky-200/80 dark:border-slate-700 text-xs font-semibold hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-sky-600 dark:text-sky-300" />
                <span>Report &amp; CSV</span>
              </button>
            </div>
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
                Budget: <span className="mask-money">{fmtINR(budget)}</span>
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
              {left >= 0 ? (
                <>
                  <span className="mask-money font-semibold">{fmtINR(left)}</span> remaining in your monthly budget ({pct}% used)
                </>
              ) : (
                <>
                  <span className="mask-money font-semibold">{fmtINR(Math.abs(left))}</span> over your monthly budget
                </>
              )}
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
                <span>Automate</span>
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
                className="w-full rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold py-3 sm:py-2.5 px-4 shadow-sm transition-colors"
              >
                + Add Expense
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Recurring Bills & SIP Reminders */}
      <RecurringBillsCard
        items={recurringItems}
        onAdd={onAddRecurring}
        onToggleActive={onToggleRecurring}
        onQueueNow={onQueueRecurring}
        onDelete={onDeleteRecurring}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Expense History with Search, Sort & Inline Edit */}
        <div className="xl:col-span-8 frost-card rounded-3xl overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-sky-200/60 dark:border-slate-800/80 space-y-3">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 sm:gap-2">
              <span className="text-sm font-bold text-slate-900 dark:text-white">Expense History</span>
              <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
                <select
                  aria-label="Sort expenses"
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  className="winter-input text-xs rounded-xl px-3 sm:px-2.5 py-2.5 sm:py-1.5 font-medium w-full sm:w-auto"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="highest">Highest Amount</option>
                  <option value="lowest">Lowest Amount</option>
                </select>
                <select
                  aria-label="Filter category"
                  value={catFilter}
                  onChange={e => setCatFilter(e.target.value)}
                  className="winter-input text-xs rounded-xl px-3 sm:px-2.5 py-2.5 sm:py-1.5 font-medium w-full sm:w-auto"
                >
                  <option value="all">All Categories</option>
                  {EXPENSE_CATEGORIES.map(c => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder='Search expenses (e.g., "swiggy", "amazon", "siri")...'
                className="w-full rounded-xl winter-input pl-10 sm:pl-9 pr-3 py-2.5 sm:py-2 text-xs sm:text-sm"
              />
            </div>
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
              ) : q || catFilter !== 'all' ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  No matching expenses found.{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setCatFilter('all');
                    }}
                    className="underline font-semibold text-sky-600 dark:text-sky-300"
                  >
                    Clear filters
                  </button>
                </p>
              ) : (
                <p className="text-xs text-slate-400 py-8 text-center">
                  No expenses recorded yet. Use the form above to add one.
                </p>
              )
            ) : (
              visible.map(e => (
                <ExpenseHistoryRow
                  key={e.id}
                  e={e}
                  onUpdate={onUpdateExpense}
                  onDelete={onDeleteExpense}
                />
              ))
            )}
          </div>

          {visible.length > 0 && (
            <div className="px-5 sm:px-6 py-3 bg-sky-50/50 dark:bg-slate-900/40 border-t border-sky-100/90 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular">
              <span>
                Showing {visible.length} of {mExp.length} expense{mExp.length === 1 ? '' : 's'}
              </span>
              <span className="font-bold text-slate-800 dark:text-slate-100">
                Total: <span className="mask-money">{fmtINR(visibleSum)}</span>
              </span>
            </div>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="xl:col-span-4 frost-card rounded-3xl p-5 sm:p-6 h-fit">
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
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(prev => (prev === cat ? 'all' : cat))}
                    className="w-full text-left space-y-1.5 hover:opacity-90 transition-opacity"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200 truncate">{cat}</span>
                      <span className="tabular font-bold text-slate-900 dark:text-white shrink-0">
                        <span className="mask-money">{fmtINR(amt)}</span>{' '}
                        <span className="font-normal text-slate-400">({catPct}%)</span>
                      </span>
                    </div>
                    <div className="w-full h-2 bg-sky-100/90 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-500 to-rose-400"
                        style={{ width: `${catPct}%` }}
                      />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
