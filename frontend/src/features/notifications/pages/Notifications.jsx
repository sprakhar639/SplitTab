import { useEffect } from "react";

import NotificationList from "../../../shared/components/NotificationList";
import PageHeader, {
  MobileTopBar,
} from "../../../shared/components/PageHeader";
import useNotifications from "../../../shared/hooks/useNotifications";

export default function Notifications() {
  const { items, loading, refresh, remove, clearAll, markSeen } =
    useNotifications();

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Opening this page marks everything on it as read.
  useEffect(() => {
    markSeen();
  });

  return (
    <div className="flex flex-col">
      <MobileTopBar bell={false} />
      <PageHeader title="Notifications" bell={false} />
      <h1 className="mb-3 text-2xl font-extrabold md:hidden">Notifications</h1>

      {items.length > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="mb-3 self-end text-sm font-bold text-rose hover:underline"
        >
          Clear all
        </button>
      )}

      <div className="st-card p-2">
        {items.length > 0 ? (
          <NotificationList items={items} onRemove={remove} />
        ) : (
          <p className="px-3 py-8 text-center text-sm text-mute">
            {loading ? "Loading…" : "You have no notifications."}
          </p>
        )}
      </div>
    </div>
  );
}
