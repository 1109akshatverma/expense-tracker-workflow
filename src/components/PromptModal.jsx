import { useEffect, useState } from 'react';

export default function PromptModal({ promptState, onClose }) {
  const [val, setVal] = useState('');

  useEffect(() => {
    if (promptState) {
      setVal(promptState.val !== undefined ? String(promptState.val) : '');
    }
  }, [promptState]);

  if (!promptState) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-md p-4">
      <div className="frost-modal rounded-3xl max-w-xs w-full p-5 space-y-3.5">
        <h3 className="font-bold text-sm">{promptState.title}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">{promptState.desc}</p>
        {promptState.showInput !== false && (
          <input
            type="number"
            min="0"
            step="any"
            value={val}
            onChange={e => setVal(e.target.value)}
            className="w-full rounded-xl winter-input px-3 py-2 text-sm tabular"
          />
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:bg-sky-100/70 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              promptState.onOk(promptState.showInput !== false ? Number(val) : true);
              onClose();
            }}
            className="px-4 py-1.5 rounded-lg btn-winter-primary text-white text-xs font-semibold"
          >
            {promptState.okText || 'OK'}
          </button>
        </div>
      </div>
    </div>
  );
}
