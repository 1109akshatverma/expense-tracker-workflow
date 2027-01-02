import { useState } from 'react';
import { CalendarClock, Pause, Play, Plus, Repeat, Send, Trash2 } from 'lucide-react';
import { EXPENSE_CATEGORIES, fmtINR, getCurrentMonthKey } from '../lib/finance.js';

export default function RecurringBillsCard({
  items = [],
  onAdd,
  onToggleActive,
  onQueueNow,
  onDelete
}) {
  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Bills & Utilities');
  const [kind, setKind] = useState('bill'); // 'bill' | 'sip'
  const [dayOfMonth, setDayOfMonth] = useState('1');

  const currentMonth = getCurrentMonthKey();

  function handleSubmit(e) {
    e.preventDefault();
    const cleanTitle = title.trim();
    const numAmt = Number(amount) || 0;
    const day = Math.min(31, Math.max(1, Number(dayOfMonth) || 1));
    if (!cleanTitle || numAmt <= 0) return;

    onAdd({
      id: 'rec-' + Date.now(),
      title: cleanTitle,
      amount: numAmt,
      category: kind === 'sip' ? 'Other' : category,
      kind,
      dayOfMonth: day,
      active: true,
      lastQueuedMonth: ''
    });

    setTitle('');
    setAmount('');
    setExpanded(false);
  }

  return (
    <div className="frost-card rounded-3xl overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-sky-200/60 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-sky-100/85 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300">
            <CalendarClock className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
              Recurring Bills &amp; SIP Reminders
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Auto-drops into Pending Review on each due date for 1-tap approval
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setExpanded(v => !v)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-3 py-2.5 sm:py-1.5 rounded-xl text-xs font-semibold btn-winter-primary text-white"
        >
          <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
          <span>{expanded ? 'Close Form' : 'Add Recurring'}</span>
        </button>
      </div>

      {expanded && (
        <form
          onSubmit={handleSubmit}
          className="px-5 sm:px-6 py-4 bg-sky-50/60 dark:bg-slate-900/50 border-b border-sky-200/60 dark:border-slate-800/80 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Type
              </label>
              <select
                value={kind}
                onChange={e => setKind(e.target.value)}
                className="w-full rounded-xl winter-input px-2.5 py-2 text-xs"
              >
                <option value="bill">Monthly Bill</option>
                <option value="sip">SIP Reminder</option>
              </select>
            </div>
            <div className="sm:col-span-4">
              <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Name *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder={kind === 'sip' ? 'e.g., HDFC Flexi Cap SIP' : 'e.g., Rent, Wi-Fi, Netflix'}
                className="w-full rounded-xl winter-input px-3 py-2 text-xs sm:text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Amount (₹) *
              </label>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="1000"
                className="w-full rounded-xl winter-input px-2.5 py-2 text-xs sm:text-sm tabular"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Due Day (1–31)
              </label>
              <input
                type="number"
                min="1"
                max="31"
                required
                value={dayOfMonth}
                onChange={e => setDayOfMonth(e.target.value)}
                className="w-full rounded-xl winter-input px-2.5 py-2 text-xs sm:text-sm tabular"
              />
            </div>
            <div className="sm:col-span-2 flex items-end">
              <button
                type="submit"
                className="w-full py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold"
              >
                Save Rule
              </button>
            </div>
            {kind === 'bill' && (
              <div className="sm:col-span-4">
                <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full rounded-xl winter-input px-2.5 py-2 text-xs"
                >
                  {EXPENSE_CATEGORIES.map(c => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </form>
      )}

      <div className="divide-y divide-sky-100/90 dark:divide-slate-800/80 px-5 sm:px-6">
        {items.length === 0 ? (
          <p className="text-xs text-slate-400 py-5 text-center">
            No recurring bills or SIP reminders saved yet. Add Rent, Wi-Fi, Netflix, or monthly SIPs once and approve them with 1 tap every month.
          </p>
        ) : (
          items.map(item => {
            const queuedThisMonth = item.lastQueuedMonth === currentMonth;
            return (
              <div
                key={item.id}
                className={`py-3.5 sm:py-3 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 sm:gap-3 ${
                  item.active === false ? 'opacity-55' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                        item.kind === 'sip'
                          ? 'ny-badge'
                          : 'bg-sky-100/85 dark:bg-sky-950/70 text-sky-800 dark:text-sky-200'
                      }`}
                    >
                      <Repeat className="w-2.5 h-2.5" />
                      {item.kind === 'sip' ? 'SIP' : 'Bill'}
                    </span>
                    <span className="text-sm sm:text-xs font-bold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </span>
                    {queuedThisMonth && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                        Queued {currentMonth}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular">
                    Every month on day {item.dayOfMonth} • {item.category}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-1.5 shrink-0">
                  <span className="tabular mask-money text-base sm:text-sm font-bold text-slate-800 dark:text-slate-100 sm:mr-1.5">
                    {fmtINR(item.amount)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onQueueNow(item)}
                      title="Send to Pending Review now"
                      className="inline-flex items-center gap-1.5 sm:gap-1 px-3 sm:px-2.5 py-2 sm:py-1.5 rounded-xl sm:rounded-lg text-xs sm:text-[11px] font-semibold bg-sky-100/80 dark:bg-sky-950/60 border border-sky-200/70 dark:border-sky-800/60 text-sky-800 dark:text-sky-200 hover:bg-sky-200/70 transition-colors"
                    >
                      <Send className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                      <span>Queue Now</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleActive(item.id)}
                      title={item.active === false ? 'Resume auto-reminder' : 'Pause auto-reminder'}
                      className="p-2.5 sm:p-1.5 rounded-xl sm:rounded-lg text-slate-400 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-slate-800"
                    >
                      {item.active === false ? <Play className="w-4 h-4 sm:w-3.5 sm:h-3.5" /> : <Pause className="w-4 h-4 sm:w-3.5 sm:h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label="Delete recurring item"
                      className="p-2.5 sm:p-1.5 rounded-xl sm:rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                    >
                      <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
