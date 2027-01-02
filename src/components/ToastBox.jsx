export default function ToastBox({ toasts }) {
  return (
    <div className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] left-4 right-4 lg:left-auto lg:bottom-5 lg:right-5 z-50 flex flex-col gap-2 pointer-events-none items-center lg:items-end">
      {toasts.map(t => {
        const bg = t.kind === 'err'
          ? 'bg-rose-600/95'
          : t.kind === 'info'
            ? 'bg-sky-900/95'
            : 'bg-emerald-600/95';
        return (
          <div
            key={t.id}
            className={`pointer-events-auto ${bg} backdrop-blur-md border border-white/15 text-white text-[13px] lg:text-xs font-semibold px-4 py-3 lg:py-2.5 rounded-2xl lg:rounded-xl shadow-xl transition-all duration-300 max-w-sm text-center lg:text-left`}
          >
            {t.msg}
          </div>
        );
      })}
    </div>
  );
}
