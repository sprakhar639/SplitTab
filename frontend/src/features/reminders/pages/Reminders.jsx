import PageHeader, {
  MobileTopBar,
} from "../../../shared/components/PageHeader";
import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  CalendarClock,
  ChartNoAxesCombined,
  Repeat2,
} from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import Button from "../../../shared/components/Button";
import Loader from "../../../shared/components/Loader";

import { getPeopleBalances } from "../../balances/balance.service";
import { getAllExpenses } from "../../expenses/expense.service";
import { getAllSettlements } from "../../settlements/settlement.service";

import ReminderCard from "../components/ReminderCard";
import ReminderForm from "../components/ReminderForm";

import {
  createReminder,
  deleteReminder,
  getReminders,
  REMINDER_TYPES,
  updateReminder,
} from "../reminder.service";

// Icons for reminder types.
const TYPE_ICONS = {
  SETTLE_UP: Bell,
  RECURRING_EXPENSE: Repeat2,
  SPENDING_REPORT: ChartNoAxesCombined,
};

// Convert aggregated balances into reminder recipients.
function getReminderPeople(peopleBalances = []) {
  const peopleWhoOweMe = [];
  const peopleIOwe = [];

  for (const person of peopleBalances) {
    const net = Number(person.net) || 0;
    const amount = Math.abs(net);

    if (amount <= 0) continue;

    const entry = {
      id: person.id,
      name: person.name,
      email: person.email,
      amount,
    };

    if (net > 0) {
      peopleWhoOweMe.push(entry);
    } else {
      peopleIOwe.push(entry);
    }
  }

  return {
    peopleWhoOweMe,
    peopleIOwe,
  };
}

export default function Reminders() {
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const [editor, setEditor] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [busy, setBusy] = useState(false);

  // Extract user ID for consistent React Compiler dependencies.
  const userId = user?.id;

  // ==========================================
  // LOAD REMINDERS AND OUTSTANDING BALANCES
  // ==========================================

  const loadData = useCallback(async () => {
    setError("");

    try {
      // Always load saved reminders first.
      const reminders = await getReminders();

      // Don't calculate balances until authentication is available.
      if (!userId) {
        setData({
          reminders,
          peopleWhoOweMe: [],
          peopleIOwe: [],
        });
        return;
      }

      const expenseData = await getAllExpenses();

      const settlements = await getAllSettlements(expenseData.groups ?? []);

      const balances = getPeopleBalances(
        expenseData.expenses ?? [],
        settlements ?? [],
        userId,
      );

      const people = getReminderPeople(balances ?? []);

      setData({
        reminders,
        ...people,
      });
    } catch (err) {
      console.error("Reminder loading error:", err);

      setError(err?.message || "Unable to load reminders.");
    }
  }, [userId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadData]);

  // ==========================================
  // CREATE / UPDATE REMINDER
  // ==========================================

  async function handleSave(payload) {
    setBusy(true);
    setError("");

    try {
      if (editor?.mode === "edit") {
        const updated = await updateReminder(editor.reminder.id, payload);

        setData((current) => ({
          ...current,
          reminders: current.reminders.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        }));
      } else {
        const created = await createReminder(payload);

        setData((current) => ({
          ...current,
          reminders: [...current.reminders, created],
        }));
      }

      setEditor(null);
    } finally {
      setBusy(false);
    }
  }

  // ==========================================
  // ENABLE / DISABLE REMINDER
  // ==========================================

  async function handleToggle(reminder) {
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      const updated = await updateReminder(reminder.id, {
        enabled: !reminder.enabled,
      });

      setData((current) => ({
        ...current,
        reminders: current.reminders.map((item) =>
          item.id === updated.id ? updated : item,
        ),
      }));
    } catch (err) {
      setError(err?.message || "Unable to update reminder.");
    } finally {
      setBusy(false);
    }
  }

  // ==========================================
  // DELETE REMINDER
  // ==========================================

  async function handleDelete() {
    if (!deletingId || busy) return;

    setBusy(true);
    setError("");

    try {
      await deleteReminder(deletingId);

      setData((current) => ({
        ...current,
        reminders: current.reminders.filter((item) => item.id !== deletingId),
      }));

      setDeletingId(null);
    } catch (err) {
      setError(err?.message || "Unable to delete reminder.");
    } finally {
      setBusy(false);
    }
  }

  // ==========================================
  // ERROR AND LOADING STATES
  // ==========================================

  if (error && !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-danger">
        {error}

        <button
          type="button"
          onClick={loadData}
          className="ml-2 font-bold underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <>
        <MobileTopBar />
        <PageHeader title="Reminders" />
        <Loader label="Loading reminders and outstanding balances..." />
      </>
    );
  }

  // ==========================================
  // CREATE / EDIT FORM PAGE
  // ==========================================

  if (editor) {
    return (
      <div className="flex flex-col gap-5">
        <MobileTopBar />
        <div className="hidden md:-mb-9 md:block">
          <PageHeader
            title={editor.mode === "edit" ? "Edit reminder" : "Create reminder"}
          />
        </div>

        <ReminderForm
          key={editor.reminder?.id ?? "new-settle-up-reminder"}
          initial={editor.reminder}
          peopleWhoOweMe={data.peopleWhoOweMe}
          peopleIOwe={data.peopleIOwe}
          onSave={handleSave}
          onCancel={() => setEditor(null)}
        />
      </div>
    );
  }

  // ==========================================
  // SORT SAVED REMINDERS
  // ==========================================

  const sortedReminders = [...data.reminders].sort(
    (a, b) => Number(b.enabled) - Number(a.enabled),
  );

  // ==========================================
  // REMINDERS LANDING PAGE
  // ==========================================

  return (
    <div className="flex flex-col gap-5 md:-mb-6 md:gap-4">
      {/* Page Header */}

      <header className="md:hidden">
        <MobileTopBar />
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">
          Reminders
        </h1>
        <p className="mt-1 text-sm text-mute">
          Choose what SplitTab should remind you about.
        </p>
      </header>

      {/* -mb-5 cancels the column gap, since the header has its own margin. */}
      <div className="hidden md:-mb-4 md:block">
        <PageHeader
          title="Reminders"
          subtitle="Choose what SplitTab should remind you about."
        />
      </div>

      {/* Reminder Types */}

      <section className="space-y-3">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {REMINDER_TYPES.map((type) => {
            const Icon = TYPE_ICONS[type.value] ?? CalendarClock;

            return (
              <button
                key={type.value}
                type="button"
                disabled={!type.available}
                onClick={() => {
                  if (type.available) {
                    setEditor({
                      mode: "create",
                      type: type.value,
                    });
                  }
                }}
                className={`flex min-h-44 flex-col items-start rounded-xl border bg-white p-5 md:min-h-0 md:p-4 text-left transition ${
                  type.available
                    ? "border-line hover:-translate-y-0.5 hover:border-deep/40 hover:shadow-sm"
                    : "cursor-not-allowed border-line opacity-65"
                }`}
              >
                <span className="mb-4 grid size-11 place-items-center md:mb-2 md:size-9 rounded-xl bg-mint/30 text-deep">
                  <Icon size={21} />
                </span>

                <span className="flex w-full items-center justify-between gap-2">
                  <span className="font-extrabold text-ink">{type.label}</span>

                  <span
                    className={`rounded-full px-2 py-1 text-[10px] font-extrabold uppercase tracking-wide ${
                      type.available
                        ? "bg-mint/40 text-deep"
                        : "bg-canvas text-mute"
                    }`}
                  >
                    {type.available ? "Available" : "Coming Soon"}
                  </span>
                </span>

                <span className="mt-2 text-sm leading-5 text-mute">
                  {type.description}
                </span>

                {type.available && (
                  <span className="mt-auto pt-4 md:pt-2 text-xs font-bold text-deep">
                    Set up reminder →
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Saved Reminders */}

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-ink">
              Your reminders
            </h2>

            <p className="text-sm text-mute">
              Manage the reminder schedules you've created.
            </p>
          </div>

          <span className="rounded-full bg-canvas px-3 py-1 text-xs font-bold text-mute">
            {sortedReminders.length} saved
          </span>
        </div>

        {sortedReminders.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {sortedReminders.map((reminder) => (
              <ReminderCard
                key={reminder.id}
                reminder={reminder}
                onToggle={() => handleToggle(reminder)}
                onEdit={() =>
                  setEditor({
                    mode: "edit",
                    reminder,
                  })
                }
                onDelete={() => setDeletingId(reminder.id)}
              />
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-dashed border-line bg-white px-5 py-10 text-center md:py-4">
            <span className="mx-auto mb-3 grid size-11 place-items-center md:hidden rounded-xl bg-mint/30 text-deep">
              <Bell size={20} />
            </span>

            <h3 className="font-extrabold text-ink">
              No reminders created yet
            </h3>

            <p className="mt-1 text-sm text-mute">
              Choose Settle-up Nudge above to create your first reminder.
            </p>
          </div>
        )}
      </section>

      {/* Information */}

      <p className="text-xs text-mute">
        Reminders are saved only in this browser. Email and messages aren't sent
        yet.
      </p>

      {/* Delete Confirmation */}

      {deletingId && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) {
              setDeletingId(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-reminder-title"
            className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl"
          >
            <h2
              id="delete-reminder-title"
              className="text-lg font-extrabold text-ink"
            >
              Delete reminder?
            </h2>

            <p className="mt-2 text-sm text-mute">
              This will remove the saved reminder configuration.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="ghost"
                disabled={busy}
                onClick={() => setDeletingId(null)}
              >
                Cancel
              </Button>

              <Button
                variant="danger"
                loading={busy}
                disabled={busy}
                onClick={handleDelete}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Non-blocking operation error */}

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
