import { Bell, Pencil, Trash2 } from "lucide-react";
import { REMINDER_TYPES, describeReminder, describeSchedule, nextRun } from "../reminder.service";

export default function ReminderCard({ reminder, onToggle, onEdit, onDelete }) {
  const type = REMINDER_TYPES.find((item) => item.value === reminder.type) ?? REMINDER_TYPES[0];
  const next = nextRun(reminder);
  const nextLabel = Number.isNaN(next.getTime()) ? "Schedule unavailable" : next.toLocaleString([], {
    weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });

  return (
    <li className={`rounded-xl border border-line bg-white p-4 ${reminder.enabled ? "" : "opacity-60"}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-mint/30 text-xl" aria-hidden="true">
          {type?.badge ?? <Bell size={20} />}
        </span>

        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs font-extrabold uppercase tracking-wider text-mute">{type.label}</p>
          <p className="font-bold text-ink">{describeReminder(reminder)}</p>
          <p className="text-xs text-mute">{describeSchedule(reminder)} · Next: {nextLabel}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-mute">
            <span>{reminder.enabled ? "On" : "Off"}</span>
            <input type="checkbox" role="switch" className="peer sr-only" checked={Boolean(reminder.enabled)} onChange={onToggle} />
            <span className="relative h-5 w-9 rounded-full bg-line transition peer-checked:bg-success peer-focus-visible:outline-2 peer-focus-visible:outline-deep after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-4" />
          </label>
          <button type="button" onClick={onEdit} className="inline-flex items-center gap-1 text-xs font-bold text-deep hover:underline"><Pencil size={13} /> Edit</button>
          <button type="button" onClick={onDelete} className="inline-flex items-center gap-1 text-xs font-bold text-danger hover:underline"><Trash2 size={13} /> Delete</button>
        </div>
      </div>
    </li>
  );
}
