// Inline status messages: success, error (with optional retry) and loading skeleton.
export function ErrorNotice({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-3 rounded-2xl bg-rose-soft px-4 py-3"
    >
      <p className="text-sm font-semibold text-[#b91c1c]">{message}</p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 text-xs font-extrabold text-brand hover:underline"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function SuccessNotice({ children }) {
  return (
    <p
      role="status"
      className="rounded-2xl bg-[#dff4e4] px-4 py-3 text-sm font-semibold text-brand"
    >
      ✓ {children}
    </p>
  );
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-brand/20 bg-white/60 px-6 py-10 text-center">
      <p className="text-[15px] font-extrabold">{title}</p>
      {children && <p className="max-w-sm text-sm text-mute">{children}</p>}
      {action}
    </div>
  );
}
