export default function Loader({ label = "Loading…" }) {
  return (
    <div
      className="flex items-center justify-center gap-3 py-16 text-sm text-mute"
      role="status"
      aria-live="polite"
    >
      <span
        className="inline-block size-6 shrink-0 animate-spin rounded-full border-[3px] border-solid border-line border-t-deep"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  );
}