import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export default function OtherModal({ open, editing, onClose, onSave }) {
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState('');
  const [invested, setInvested] = useState('');
  const [current, setCurrent] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setName(editing.name || '');
      setPlatform(editing.platform || '');
      setInvested(String(editing.invested ?? ''));
      setCurrent(String(editing.current ?? ''));
    } else {
      setName('');
      setPlatform('');
      setInvested('');
      setCurrent('');
    }
  }, [open, editing]);

  if (!open) return null;

  function handleSubmit(e) {
    e.preventDefault();
    onSave(
      {
        id: editing?.id || 'h-' + Date.now(),
        type: 'other',
        name: name.trim(),
        platform: platform.trim(),
        invested: Number(invested) || 0,
        current: Number(current) || 0
      },
      Boolean(editing)
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-md p-0 sm:p-4">
      <div className="frost-modal sheet-slide-up rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 sm:p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:pb-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-base">{editing ? 'Edit Investment' : 'Add Other Investment'}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close investment modal"
            className="p-2.5 sm:p-1.5 rounded-xl sm:rounded-lg text-slate-400 hover:bg-sky-100/80 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5 sm:w-4 sm:h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="otherName" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Name *
            </label>
            <input
              id="otherName"
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g., PPF Account, Sovereign Gold Bond, Kite Stocks"
              className="w-full rounded-xl winter-input px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="otherPlatform" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Where Invested *
            </label>
            <input
              id="otherPlatform"
              type="text"
              required
              value={platform}
              onChange={e => setPlatform(e.target.value)}
              placeholder="e.g., Zerodha Kite, SBI, Post Office"
              className="w-full rounded-xl winter-input px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="otherInvested" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Invested (₹) *
              </label>
              <input
                id="otherInvested"
                type="number"
                min="0"
                step="any"
                required
                value={invested}
                onChange={e => setInvested(e.target.value)}
                className="w-full rounded-xl winter-input px-3.5 py-2 text-sm tabular"
              />
            </div>
            <div>
              <label htmlFor="otherCurrent" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Current Value (₹) *
              </label>
              <input
                id="otherCurrent"
                type="number"
                min="0"
                step="any"
                required
                value={current}
                onChange={e => setCurrent(e.target.value)}
                className="w-full rounded-xl winter-input px-3.5 py-2 text-sm tabular"
              />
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
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
