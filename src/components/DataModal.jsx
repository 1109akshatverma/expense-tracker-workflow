import { ChevronRight, Download, FileSpreadsheet, Mic, Trash2, Upload, X } from 'lucide-react';

export default function DataModal({
  open,
  user,
  useCloudApi,
  onClose,
  onOpenAutomation,
  onOpenReport,
  onExport,
  onImport,
  onClearAll
}) {
  if (!open) return null;

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onImport(reader.result);
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-md p-0 sm:p-4">
      <div className="frost-modal sheet-slide-up rounded-t-3xl sm:rounded-3xl max-w-sm w-full p-5 sm:p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:pb-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base">Account &amp; Backup</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-2.5 sm:p-1.5 rounded-xl sm:rounded-lg text-slate-400 hover:bg-sky-100/80 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5 sm:w-4 sm:h-4" />
          </button>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {user
            ? `Signed in as ${user.name} (@${user.username}) • ${useCloudApi ? 'Synced to Vercel Cloud DB' : 'Local Preview Storage'}`
            : 'Signed in privately.'}
        </p>

        <button
          type="button"
          onClick={onOpenAutomation}
          className="w-full p-3 rounded-2xl bg-sky-50/85 dark:bg-sky-950/45 border border-sky-200/80 dark:border-sky-800/60 hover:bg-sky-100/80 dark:hover:bg-sky-900/50 transition-colors flex items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-2 rounded-xl brand-mark text-white shrink-0">
              <Mic className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white">Siri &amp; Expense Automation</p>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                Token, iCloud Shortcut &amp; setup steps
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-sky-600 dark:text-sky-300 shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenReport}
          className="w-full p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200/75 dark:border-emerald-800/50 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40 transition-colors flex items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-2 rounded-xl bg-emerald-600 text-white shrink-0">
              <FileSpreadsheet className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white">Monthly Report &amp; CSV Exports</p>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                Printable PDF snapshot &amp; Excel-ready CSVs
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0" />
        </button>

        <div className="space-y-2 pt-1 border-t border-sky-200/60 dark:border-slate-800/80">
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
