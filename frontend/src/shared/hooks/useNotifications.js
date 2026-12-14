import { useMemo, useState } from "react";

import { useAppData } from "../../context/AppDataContext";
import { useAuth } from "../../context/AuthContext";
import {
  buildActivity,
  computeStats,
} from "../../features/overview/overview.utils";
import formatCurrency from "../utils/formatCurrency";

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Without storage, changes last until the page is reloaded.
  }
}

// Notifications built from expense and payment data. Deleted and read state
// are kept in this browser.
export default function useNotifications() {
  const { user } = useAuth();
  const { data, refresh } = useAppData();
  const myId = user?.id;

  const hiddenKey = `notifications-hidden:${myId}`;
  const seenKey = `notifications-seen:${myId}`;
  const [hidden, setHidden] = useState(() => load(hiddenKey, []));
  const [seen, setSeen] = useState(() => load(seenKey, 0));

  const all = useMemo(() => {
    if (!data || !myId) return [];

    // The amount is part of the id, so a changed balance shows up again.
    const pending = computeStats(data, myId).attention.map((person) => ({
      id: `p-${person.id}-${person.net}`,
      title:
        person.net > 0
          ? `${person.name} will pay you ${formatCurrency(person.net)}`
          : `You need to pay ${person.name} ${formatCurrency(-person.net)}`,
      detail: "Pending payment",
      to: "/balances",
      time: 0,
    }));

    const updates = buildActivity(data, myId)
      .filter((item) =>
        item.kind === "expense"
          ? item.involved === "owe"
          : item.direction === "in",
      )
      .map((item) => {
        const expense = item.kind === "expense";

        return {
          id: item.id,
          title: expense
            ? `${item.payer} added ${item.title}`
            : `${item.other} paid you ${formatCurrency(item.amount)}`,
          detail: expense
            ? `Your share ${formatCurrency(item.share)} · ${item.groupName}`
            : item.groupName,
          to: expense
            ? `/groups/${item.groupId}/expenses/${item.expenseId}`
            : `/groups/${item.groupId}`,
          time: Date.parse(item.createdAt) || 0,
        };
      });

    return [...pending, ...updates];
  }, [data, myId]);

  const items = all.filter((item) => !hidden.includes(item.id));
  const newest = Math.max(0, ...items.map((item) => item.time));

  function hide(ids) {
    const next = [...hidden, ...ids];
    setHidden(next);
    save(hiddenKey, next);
  }

  return {
    items,
    loading: !data,
    unread: newest > seen,
    refresh,
    remove: (id) => hide([id]),
    clearAll: () => hide(items.map((item) => item.id)),
    markSeen() {
      if (newest > seen) {
        setSeen(newest);
        save(seenKey, newest);
      }
    },
  };
}
