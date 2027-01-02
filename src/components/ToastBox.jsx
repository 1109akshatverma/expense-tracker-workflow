export default function ToastBox({ toasts }) {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => {
        const bg = t.kind === 'err'
          ? 'bg-rose-600/95'
          : t.kind === 'info'
            ? 'bg-sky-900/95'
            : 'bg-emerald-600/95';
        return (
          <div
            key={t.id}
            className={`pointer-events-auto ${bg} backdrop-blur-md border border-white/15 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl transition-all duration-300`}
          >
            {t.msg}
          </div>
        );
      })}
    </div>
  );
}
