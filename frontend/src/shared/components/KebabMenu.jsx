import { EllipsisVertical } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

// A small "more options" popover. Items: { label, icon, to, onClick, tone }.
export default function KebabMenu({ items, label = "More options", className = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    function onPointerDown(event) {
      if (!ref.current?.contains(event.target)) setOpen(false);
    }

    function onKeyDown(event) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={ref} className={`${/\b(absolute|fixed)\b/.test(className) ? "" : "relative"} ${className}`}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="grid size-9 place-items-center rounded-full text-ink/80 transition hover:bg-black/5"
      >
        <EllipsisVertical className="size-5" />
      </button>

      {open && (
        <div
          role="menu"
          className="st-card absolute right-0 top-full z-50 mt-1 w-52 p-1.5"
        >
          {items.map((item) => {
            const Icon = item.icon;
            const classes = `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition hover:bg-black/[0.04] ${
              item.tone === "danger" ? "text-rose" : "text-ink"
            }`;
            const content = (
              <>
                {Icon && <Icon className="size-4 shrink-0" />}
                {item.label}
              </>
            );

            return item.to ? (
              <Link key={item.label} role="menuitem" to={item.to} className={classes} onClick={() => setOpen(false)}>
                {content}
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                className={classes}
                onClick={() => {
                  setOpen(false);
                  item.onClick?.();
                }}
              >
                {content}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
