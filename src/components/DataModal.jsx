import { Download, Trash2, Upload, X } from 'lucide-react';

export default function DataModal({ open, user, useCloudApi, onClose, onExport, onImport, onClearAll }) {
  if (!open) return null;

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onImport(reader.result);
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-md p-4">
      <div className="frost-modal rounded-3xl max-w-sm w-full p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base">Account &amp; Backup</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-sky-100/80 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {user
            ? `Signed in as ${user.name} (@${user.username}) • ${useCloudApi ? 'Synced to Vercel Cloud DB' : 'Local Preview Storage'}`
            : 'Signed in privately.'}
        </p>
        <div className="space-y-2">
          <button
            type="button"
            onClick={onExport}
            className="w-full py-2.5 px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" /> Export JSON Backup
          </button>
          <label className="w-full py-2.5 px-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" /> Import JSON Backup
            <input type="file" accept=".json" onChange={handleFileChange} className="hidden" />
          </label>
          <button
            type="button"
            onClick={onClearAll}
            className="w-full py-2.5 px-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" /> Clear All &amp; Start Empty
          </button>
        </div>
      </div>
    </div>
  );
}
