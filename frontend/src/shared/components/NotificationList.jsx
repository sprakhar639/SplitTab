import { X } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotificationList({ items, onOpen, onRemove }) {
  return (
    <ul className="divide-y divide-black/[0.06]">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-1">
          <Link
            to={item.to}
            onClick={onOpen}
            className="block min-w-0 flex-1 rounded-xl px-3 py-2.5 text-sm transition hover:bg-black/[0.04]"
          >
            <span className="block font-bold">{item.title}</span>
            <span className="block text-xs text-mute">{item.detail}</span>
          </Link>

          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label={`Delete notification: ${item.title}`}
            title="Delete"
            className="grid size-8 shrink-0 place-items-center rounded-full text-mute transition hover:bg-black/5 hover:text-ink"
          >
            <X className="size-4" />
          </button>
        </li>
      ))}
    </ul>
  );
}
