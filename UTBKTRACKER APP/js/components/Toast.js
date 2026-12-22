// Toast Notification Stack Component
(function (UTBK) {
  var html = window.html;

  UTBK.ToastContainer = function ToastContainer(props) {
    var toasts = props.toasts || [];
    var onDismiss = props.onDismiss;
    var Icons = UTBK.Icons;

    if (!toasts.length) return null;

    return html`
      <div className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-[90] flex flex-col gap-2 pointer-events-none">
        ${toasts.map(function (t) {
          var isErr = t.type === 'error';
          var isWarn = t.type === 'warning';
          var isInfo = t.type === 'info';
          var tone = isErr
            ? 'bg-rose-50 dark:bg-rose-950/90 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
            : isWarn
            ? 'bg-amber-50 dark:bg-amber-950/90 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
            : isInfo
            ? 'bg-sky-50 dark:bg-sky-950/90 border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-200'
            : 'bg-white dark:bg-slate-900 border-emerald-200 dark:border-emerald-700/60 text-slate-800 dark:text-slate-100';

          var IconComp = isErr || isWarn ? Icons.AlertTriangle : isInfo ? Icons.Info : Icons.CheckCircle;
          var iconColor = isErr
            ? 'text-rose-500'
            : isWarn
            ? 'text-amber-500'
            : isInfo
            ? 'text-sky-500'
            : 'text-emerald-500';

          return html`
            <div
              key=${t.id}
              className=${'pointer-events-auto animate-toast-in flex items-start gap-3 px-4 py-3 rounded-2xl border shadow-lg backdrop-blur-md ' + tone}
            >
              <${IconComp} className=${'w-5 h-5 shrink-0 mt-0.5 ' + iconColor} />
              <div className="flex-1 min-w-0">
                ${t.title && html`<div className="text-sm font-semibold leading-snug">${t.title}</div>`}
                <div className="text-xs sm:text-sm opacity-90 leading-relaxed">${t.message}</div>
              </div>
              <button
                onClick=${function () { onDismiss(t.id); }}
                className="p-1 rounded-lg opacity-60 hover:opacity-100 transition-opacity"
                aria-label="Tutup notifikasi"
              >
                <${Icons.X} className="w-4 h-4" />
              </button>
            </div>
          `;
        })}
      </div>
    `;
  };
})(window.UTBK);
