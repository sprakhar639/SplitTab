import { Bell, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { isEnabled } from "../../config/features";
import useNotifications from "../hooks/useNotifications";
import NotificationList from "./NotificationList";
import UserMenu from "./UserMenu";

// The bell shows the latest notifications. The full list has its own page.
function BellButton() {
  const { items, loading, unread, refresh, remove, clearAll, markSeen } =
    useNotifications();
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    function close(event) {
      if (event.type === "keydown" && event.key !== "Escape") return;
      if (event.type === "mousedown" && box.current?.contains(event.target)) {
        return;
      }
      setOpen(false);
    }

    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);

    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  function toggle() {
    if (open) markSeen();
    else refresh();

    setOpen(!open);
  }

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={unread ? "Notifications (new)" : "Notifications"}
        className="relative grid size-11 place-items-center rounded-full text-ink transition hover:bg-black/5"
      >
        <Bell className="size-[22px]" strokeWidth={1.9} />
        {unread && (
          <span className="absolute right-[11px] top-[10px] size-2.5 rounded-full bg-[#22c55e] ring-2 ring-white" />
        )}
      </button>

      {open && (
        <div className="st-card absolute right-0 top-full z-50 mt-2 w-[min(21rem,calc(100vw-5rem))] p-2 text-left">
          <div className="flex items-center justify-between px-3 py-1">
            <p className="font-extrabold">Notifications</p>
            <button
              type="button"
              onClick={toggle}
              aria-label="Close notifications"
              title="Close"
              className="grid size-8 place-items-center rounded-full hover:bg-black/5"
            >
              <X className="size-4" />
            </button>
          </div>

          {items.length > 0 ? (
            <div className="max-h-[55vh] overflow-y-auto">
              <NotificationList
                items={items.slice(0, 5)}
                onOpen={toggle}
                onRemove={remove}
              />
            </div>
          ) : (
            <p className="px-3 py-4 text-sm text-mute">
              {loading ? "Loading…" : "You have no notifications."}
            </p>
          )}

          <div className="flex items-center justify-between border-t border-black/[0.06] px-3 pb-1 pt-3 text-sm font-bold">
            <Link to="/notifications" onClick={toggle} className="text-brand">
              See all
            </Link>
            {items.length > 0 && (
              <button type="button" onClick={clearAll} className="text-rose">
                Clear all
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TopActions({ bell = true, menu = true }) {
  return (
    <div className="flex items-center gap-1.5">
      {bell && isEnabled("notifications") && <BellButton />}
      {menu && <UserMenu />}
    </div>
  );
}
