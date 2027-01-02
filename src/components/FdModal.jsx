import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { computeDeposit, fmtINR, getTodayIsoLocal } from '../lib/finance.js';

export default function FdModal({ open, editing, onClose, onSave }) {
  const [subtype, setSubtype] = useState('FD');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [startDate, setStartDate] = useState(getTodayIsoLocal());
  const [tenureMonths, setTenureMonths] = useState('12');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setSubtype(editing.subtype || 'FD');
      setName(editing.name || '');
      setAmount(String(editing.amount || ''));
      setRate(String(editing.rate || ''));
      setStartDate(editing.startDate || getTodayIsoLocal());
      setTenureMonths(String(editing.tenureMonths || 12));
    } else {
      setSubtype('FD');
      setName('');
      setAmount('');
      setRate('');
      setStartDate(getTodayIsoLocal());
      setTenureMonths('12');
    }
  }, [open, editing]);

  if (!open) return null;

  const preview = computeDeposit({
    subtype,
    amount: Number(amount) || 0,
    rate: Number(rate) || 0,
    startDate,
    tenureMonths: Number(tenureMonths) || 12
  });

  function handleSubmit(e) {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;
    onSave(
      {
        id: editing?.id || 'h-' + Date.now(),
        type: 'deposit',
        subtype,
        name: cleanName,
        platform: cleanName,
        amount: Number(amount) || 0,
        rate: Number(rate) || 0,
        startDate,
        tenureMonths: Number(tenureMonths) || 12
      },
      Boolean(editing)
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-md p-0 sm:p-4">
      <div className="frost-modal sheet-slide-up rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 sm:p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:pb-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-base">{editing ? `Edit ${editing.subtype}` : 'Add FD / RD'}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close deposit modal"
            className="p-2.5 sm:p-1.5 rounded-xl sm:rounded-lg text-slate-400 hover:bg-sky-100/80 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5 sm:w-4 sm:h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-2 p-1 bg-sky-100/75 dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setSubtype('FD')}
              className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                subtype === 'FD' ? 'bg-white dark:bg-slate-900 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'
              }`}
            >
              Fixed Deposit (FD)
            </button>
            <button
              type="button"
              onClick={() => setSubtype('RD')}
              className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                subtype === 'RD' ? 'bg-white dark:bg-slate-900 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'
              }`}
            >
              Recurring Deposit (RD)
            </button>
          </div>

          <div>
            <label htmlFor="fdName" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Bank / Deposit Name *
            </label>
            <input
              id="fdName"
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g., HDFC Bank FD, SBI RD"
              className="w-full rounded-xl winter-input px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="fdAmount" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {subtype === 'FD' ? 'Deposit Principal (₹) *' : 'Monthly RD Installment (₹) *'}
              </label>
              <input
                id="fdAmount"
                type="number"
                min="100"
                step="any"
                required
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="100000"
                className="w-full rounded-xl winter-input px-3.5 py-2 text-sm tabular"
              />
            </div>
            <div>
              <label htmlFor="fdRate" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Interest Rate (% p.a.) *
              </label>
              <input
                id="fdRate"
                type="number"
                min="0.1"
                max="20"
                step="0.05"
                required
                value={rate}
                onChange={e => setRate(e.target.value)}
                placeholder="7.25"
                className="w-full rounded-xl winter-input px-3.5 py-2 text-sm tabular"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="fdStartDate" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Start Date *
              </label>
              <input
                id="fdStartDate"
                type="date"
                required
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full rounded-xl winter-input px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="fdTenureMonths" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Tenure (Months) *
              </label>
              <input
                id="fdTenureMonths"
                type="number"
                min="1"
                max="240"
                required
                value={tenureMonths}
                onChange={e => setTenureMonths(e.target.value)}
                className="w-full rounded-xl winter-input px-3.5 py-2 text-sm tabular"
              />
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/60 p-3 text-xs space-y-1 tabular">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">Auto Value Today:</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-300">{fmtINR(preview.current)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Est. Maturity Value:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{fmtINR(preview.maturityVal)}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-sky-100/70 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl btn-winter-primary text-white text-xs font-semibold">
              Save Deposit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
