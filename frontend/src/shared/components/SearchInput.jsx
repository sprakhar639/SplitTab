import { Search } from "lucide-react";

export default function SearchInput({
  value,
  onChange,
  onSubmit,
  placeholder = "Search…",
  label,
  className = "",
}) {
  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(value);
      }}
      className={className}
    >
      <label className="relative block">
        <span className="sr-only">{label ?? placeholder}</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-ink" />
        <input
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="h-12 w-full rounded-full border border-black/[0.06] bg-white pl-11 pr-4 text-sm font-medium text-ink shadow-[0_6px_18px_-8px_rgba(6,37,30,0.18)] outline-none transition placeholder:text-mute focus:border-brand/40 focus:ring-4 focus:ring-brand/10 [&::-webkit-search-cancel-button]:appearance-none"
        />
      </label>
    </form>
  );
}
