export default function FilterChips({ items, value, onChange, className = "" }) {
  return (
    <div role="group" className={`no-scrollbar flex gap-2.5 overflow-x-auto py-1 ${className}`}>
      {items.map((item) => {
        const active = item.key === value;

        return (
          <button
            key={item.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.key)}
            className={`shrink-0 rounded-full px-[18px] py-2.5 text-[13.5px] font-bold transition ${
              active
                ? "st-primary"
                : "border border-black/[0.06] bg-white text-ink shadow-[0_4px_12px_-6px_rgba(6,37,30,0.18)] hover:bg-[#f3faf5]"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
