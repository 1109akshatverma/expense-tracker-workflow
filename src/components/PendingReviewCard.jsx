import { useState } from 'react';
import { Check, CheckCheck, Mic, RefreshCw, Repeat, Send, Trash2, X } from 'lucide-react';
import { EXPENSE_CATEGORIES, fmtINR } from '../lib/finance.js';

function PendingRow({ item, onApprove, onDiscard }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title || '');
  const [amount, setAmount] = useState(String(item.amount || ''));
  const [category, setCategory] = useState(
    EXPENSE_CATEGORIES.includes(item.category) ? item.category : 'Other'
  );
  const [date, setDate] = useState(item.date || '');

  function handleApproveEdited() {
    const cleanTitle = title.trim() || item.title || 'Quick Expense';
    const numAmt = Number(amount);
    if (!Number.isFinite(numAmt) || numAmt <= 0) return;
    onApprove(item.id, {
      title: cleanTitle,
      amount: numAmt,
      category,
      date: date || item.date
    });
  }

  return (
    <div className="py-3.5 space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-start sm:justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="ny-badge inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
              {item.source === 'telegram' ? (
                <Send className="w-2.5 h-2.5" />
              ) : item.source === 'recurring' ? (
                <Repeat className="w-2.5 h-2.5" />
              ) : (
                <Mic className="w-2.5 h-2.5" />
              )}
              {item.source || 'siri'}
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-sky-100/80 dark:bg-sky-950/70 text-sky-800 dark:text-sky-200">
              {item.category}
            </span>
            <span className="text-[11px] text-slate-400 tabular">{item.date}</span>
          </div>
          <p className="text-[15px] sm:text-sm font-bold text-slate-900 dark:text-white break-words sm:truncate">{item.title}</p>
          {item.rawText && item.rawText.toLowerCase() !== String(item.title || '').toLowerCase() && (
            <p className="text-xs sm:text-[11px] text-slate-500 dark:text-slate-400 italic break-words sm:truncate">
              &ldquo;{item.rawText}&rdquo;
            </p>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-1 sm:pt-0">
          <span className="tabular mask-money text-base sm:text-sm font-extrabold text-amber-700 dark:text-amber-300 sm:mr-1">
            {fmtINR(item.amount)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditing(v => !v)}
              className="px-3 sm:px-2.5 py-2 sm:py-1.5 rounded-xl sm:rounded-lg text-xs sm:text-[11px] font-semibold bg-white/80 dark:bg-slate-800/80 border border-sky-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors"
            >
              {editing ? 'Close' : 'Edit'}
            </button>
            <button
              type="button"
              onClick={() => (editing ? handleApproveEdited() : onApprove(item.id, item))}
              title="Approve & add to expenses"
              className="inline-flex items-center gap-1.5 sm:gap-1 px-3.5 sm:px-2.5 py-2 sm:py-1.5 rounded-xl sm:rounded-lg text-xs sm:text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
            >
              <Check className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span>Approve</span>
            </button>
            <button
              type="button"
              onClick={() => onDiscard(item.id)}
              title="Discard"
              aria-label="Discard pending expense"
              className="p-2 sm:p-1.5 rounded-xl sm:rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50/80 dark:hover:bg-rose-950/50 transition-colors"
            >
              {editing ? <X className="w-4 h-4 sm:w-3.5 sm:h-3.5" /> : <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {editing && (
        <div className="grid grid-cols-2 sm:grid-cols-12 gap-2 pt-2 pl-1">
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Description"
            className="col-span-2 sm:col-span-4 rounded-xl winter-input px-3 py-1.5 text-xs"
          />
          <input
            type="number"
            min="1"
            step="any"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="Amount"
            className="col-span-1 sm:col-span-2 rounded-xl winter-input px-2.5 py-1.5 text-xs tabular"
          />
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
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
            value={date}
            onChange={e => setDate(e.target.value)}
            className="col-span-2 sm:col-span-3 rounded-xl winter-input px-2 py-1.5 text-xs"
          />
        </div>
      )}
    </div>
  );
}

export default function PendingReviewCard({
  pending,
  loading,
  onRefresh,
  onApprove,
  onApproveAll,
  onDiscard
}) {
  if (!pending || pending.length === 0) return null;

  const pendingTotal = pending.reduce((s, p) => s + (Number(p.amount) || 0), 0);

  return (
    <div className="frost-card rounded-3xl overflow-hidden border border-amber-300/60 dark:border-amber-500/35">
      <div className="shimmer-line w-full" />
      <div className="px-5 sm:px-6 py-4 border-b border-amber-200/60 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 bg-amber-50/50 dark:bg-amber-950/20">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="ny-badge text-[11px] font-bold px-2.5 py-0.5 rounded-full tabular">
            {pending.length} Pending
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
              Pending Review Inbox
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular">
              <span className="mask-money font-semibold">{fmtINR(pendingTotal)}</span> captured automatically • Not counted until approved
            </p>
          </div>
        </div>

        <div className="w-full sm:w-auto flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="Check for new Siri entries"
            className="p-2.5 sm:p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-sky-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 sm:w-3.5 sm:h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onApproveAll}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-3 py-2.5 sm:py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <CheckCheck className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            <span>Approve All</span>
          </button>
        </div>
      </div>

      <div className="divide-y divide-amber-100/90 dark:divide-slate-800/80 px-5 sm:px-6">
        {pending.map(item => (
          <PendingRow
            key={item.id}
            item={item}
            onApprove={onApprove}
            onDiscard={onDiscard}
          />
        ))}
      </div>
    </div>
  );
}
