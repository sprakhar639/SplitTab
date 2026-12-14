import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Search,
  Send,
} from "lucide-react";

import Avatar from "../../../shared/components/Avatar";
import Button from "../../../shared/components/Button";
import formatCurrency from "../../../shared/utils/formatCurrency";

const FREQUENCIES = [
  { value: "DAILY", label: "Daily" },
  { value: "WEEKLY", label: "Weekly" },
  { value: "MONTHLY", label: "Monthly" },
];

// ============================================
// SEARCHABLE PEOPLE SELECTOR
// ============================================

function PersonPicker({
  people = [],
  selectedIds = [],
  onChange,
  label,
  direction,
  error,
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const filteredPeople = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) return people;

    return people.filter((person) =>
      [person.name, person.email].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(normalized),
      ),
    );
  }, [people, query]);

  const allVisibleSelected =
    filteredPeople.length > 0 &&
    filteredPeople.every((person) => selectedIds.includes(String(person.id)));

  function togglePerson(id) {
    const key = String(id);

    onChange(
      selectedIds.includes(key)
        ? selectedIds.filter((item) => item !== key)
        : [...selectedIds, key],
    );
  }

  function toggleAllVisible() {
    const visibleIds = filteredPeople.map((person) => String(person.id));

    if (allVisibleSelected) {
      onChange(selectedIds.filter((id) => !visibleIds.includes(id)));
    } else {
      onChange([...new Set([...selectedIds, ...visibleIds])]);
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-ink">
        {label}
        <span className="text-danger"> *</span>
        {error && (
          <span role="alert" className="ml-2 font-semibold text-danger">
            Select at least one person.
          </span>
        )}
      </label>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        {/* Search */}

        <div className="flex items-center gap-2 border-b border-line px-3">
          <Search size={16} className="shrink-0 text-mute" />

          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setOpen(true)}
            placeholder="Search by name or email..."
            className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-mute"
          />

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="text-mute"
            aria-label="Toggle people list"
          >
            <ChevronDown
              size={17}
              className={`transition ${open ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        {/* People List */}

        {open && (
          <div className="max-h-64 overflow-y-auto md:max-h-[13.5rem]">
            {/* Select All */}

            <label className="flex cursor-pointer items-center gap-3 border-b border-line bg-mint/20 px-3 py-2.5 text-sm font-bold hover:bg-mint/30">
              <input
                type="checkbox"
                checked={allVisibleSelected}
                onChange={toggleAllVisible}
                className="size-4 accent-deep"
              />

              <span>Select All</span>

              <span className="text-xs font-normal text-mute">
                ({filteredPeople.length}{" "}
                {filteredPeople.length === 1 ? "person" : "people"})
              </span>
            </label>

            {/* Individual People */}

            {filteredPeople.length > 0 ? (
              filteredPeople.map((person) => {
                const id = String(person.id);
                const checked = selectedIds.includes(id);

                return (
                  <label
                    key={id}
                    className="grid cursor-pointer grid-cols-[16px_32px_minmax(0,1fr)_auto] items-center gap-3 border-b border-line px-3 py-2 last:border-0 hover:bg-canvas/70"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePerson(id)}
                      className="size-4 accent-deep"
                    />

                    <Avatar name={person.name} id={person.id} size="size-8" />

                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-ink">
                        {person.name}
                      </span>

                      <span className="block truncate text-xs text-mute">
                        {person.email || "No email available"}
                      </span>
                    </span>

                    <span className="whitespace-nowrap rounded-full bg-mint/30 px-2 py-1 text-[10px] font-bold text-deep">
                      {direction === "in" ? "pays you " : "you pay "}
                      {formatCurrency(person.amount)}
                    </span>
                  </label>
                );
              })
            ) : (
              <p className="px-3 py-8 text-center text-xs md:py-4 text-mute">
                {query
                  ? "No matching people found."
                  : direction === "in"
                    ? "No one needs to pay you."
                    : "You don't need to pay anyone."}
              </p>
            )}
          </div>
        )}
      </div>

      <p className="text-right text-xs text-mute md:hidden">
        {selectedIds.length} selected
      </p>
    </div>
  );
}

// ============================================
// REMINDER PANEL
// ============================================

function ReminderPanel({
  title,
  description,
  icon: Icon,
  enabled,
  onEnabledChange,
  people,
  selectedIds,
  onSelectionChange,
  label,
  direction,
  error,
}) {
  return (
    <section className="h-full overflow-hidden rounded-xl border border-line bg-white">
      {/* Header */}

      <div className="flex items-center justify-between gap-3 bg-mint/25 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-deep">
            <Icon size={19} />
          </span>

          <div className="min-w-0">
            <h2 className="font-extrabold text-ink">{title}</h2>

            <p className="text-xs text-mute">{description}</p>
          </div>
        </div>

        {/* Toggle */}

        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          onClick={() => onEnabledChange(!enabled)}
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${
            enabled ? "bg-deep" : "bg-slate-300"
          }`}
        >
          <span
            className={`absolute top-1 size-4 rounded-full bg-white transition ${
              enabled ? "left-6" : "left-1"
            }`}
          />
        </button>
      </div>

      {/* Body */}

      <div className="p-4 md:p-3">
        {enabled ? (
          <PersonPicker
            people={people}
            selectedIds={selectedIds}
            onChange={onSelectionChange}
            label={label}
            direction={direction}
            error={error}
          />
        ) : (
          <p className="py-4 text-sm text-mute">This reminder is turned off.</p>
        )}
      </div>
    </section>
  );
}

// ============================================
// MAIN REMINDER FORM
// ============================================

export default function ReminderForm({
  initial,
  peopleWhoOweMe = [],
  peopleIOwe = [],
  onSave,
  onCancel,
}) {
  const [frequency, setFrequency] = useState(initial?.frequency ?? "DAILY");

  const [time, setTime] = useState(initial?.time ?? "09:00");

  const [remindOthersEnabled, setRemindOthersEnabled] = useState(
    initial?.remindOthersEnabled ?? true,
  );

  const [remindMeEnabled, setRemindMeEnabled] = useState(
    initial?.remindMeEnabled ?? true,
  );

  const [othersSelected, setOthersSelected] = useState(
    (initial?.remindOthersUserIds ?? []).map(String),
  );

  const [meSelected, setMeSelected] = useState(
    (initial?.remindMeUserIds ?? []).map(String),
  );

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // ==========================================
  // FORM SUBMISSION
  // ==========================================

  async function submit(event) {
    event.preventDefault();

    const nextErrors = {};

    if (remindOthersEnabled && othersSelected.length === 0) {
      nextErrors.others = "Select at least one person to remind.";
    }

    if (remindMeEnabled && meSelected.length === 0) {
      nextErrors.me = "Select at least one person for your reminders.";
    }

    if (!remindOthersEnabled && !remindMeEnabled) {
      nextErrors.form = "Enable at least one reminder.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      type: "SETTLE_UP",

      frequency,
      dayOfWeek: initial?.dayOfWeek ?? 1,
      dayOfMonth: initial?.dayOfMonth ?? 1,

      time,

      channels: ["email"],

      enabled: initial?.enabled ?? true,

      remindOthersEnabled,
      remindMeEnabled,

      remindOthersUserIds: remindOthersEnabled ? othersSelected : [],

      remindMeUserIds: remindMeEnabled ? meSelected : [],
    };

    setSaving(true);

    try {
      await onSave(payload);
    } catch (error) {
      setErrors({
        form: error?.message || "Could not save this reminder.",
      });
    } finally {
      setSaving(false);
    }
  }

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <form
      onSubmit={submit}
      className="mx-auto flex w-full max-w-6xl flex-col gap-5 md:-mb-6 md:gap-3"
      noValidate
    >
      {/* Page Header */}

      <header className="md:hidden">
        <div className="mb-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 text-xs font-semibold text-mute transition hover:text-deep"
          >
            <ArrowLeft size={15} />
            Reminders
            <span>›</span>
            {initial ? "Edit Reminder" : "Create Reminder"}
          </button>
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-ink">
          {initial ? "Edit Reminder" : "Create Reminder"}
        </h1>

        <p className="text-sm text-mute">
          Choose who to remind and when reminders should run.
        </p>
      </header>

      {/* ================================== */}
      {/* REMINDER SCHEDULE */}
      {/* ================================== */}

      <section className="rounded-xl border border-line bg-white p-4 sm:p-5 md:!p-3">
        <div className="mb-4 flex items-center gap-2 md:hidden">
          <CalendarDays size={19} className="text-deep" />

          <h2 className="font-extrabold text-ink">Reminder Schedule</h2>
        </div>

        <div className="grid gap-5 md:grid-cols-[1fr_220px]">
          {/* Frequency */}

          <div>
            <label className="mb-2 block text-xs font-bold text-ink">
              Frequency
            </label>

            <div className="grid grid-cols-3 gap-2">
              {FREQUENCIES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFrequency(option.value)}
                  aria-pressed={frequency === option.value}
                  className={`rounded-lg border px-2 py-2.5 text-sm font-bold transition ${
                    frequency === option.value
                      ? "border-deep bg-deep text-white"
                      : "border-line bg-white text-ink hover:border-deep/40"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Time */}

          <div>
            <label
              htmlFor="reminder-time"
              className="mb-2 block text-xs font-bold text-ink"
            >
              Time
            </label>

            <div className="flex h-[42px] items-center gap-2 rounded-lg border border-line px-3">
              <Clock3 size={16} className="text-mute" />

              <input
                id="reminder-time"
                type="time"
                value={time}
                onChange={(event) => setTime(event.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================================== */}
      {/* SIDE-BY-SIDE REMINDER PANELS */}
      {/* ================================== */}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2 md:gap-3">
        {/* REMIND OTHERS */}

        <div className="min-w-0">
          <ReminderPanel
            title="Others pay you"
            description="Remind people who need to pay you."
            icon={Send}
            enabled={remindOthersEnabled}
            onEnabledChange={setRemindOthersEnabled}
            people={peopleWhoOweMe}
            selectedIds={othersSelected}
            onSelectionChange={setOthersSelected}
            label="Who should get a reminder?"
            direction="in"
            error={errors.others}
          />
        </div>

        {/* REMIND ME */}

        <div className="min-w-0">
          <ReminderPanel
            title="You pay others"
            description="Remind me about money I need to pay."
            icon={Bell}
            enabled={remindMeEnabled}
            onEnabledChange={setRemindMeEnabled}
            people={peopleIOwe}
            selectedIds={meSelected}
            onSelectionChange={setMeSelected}
            label="Who do you need to pay?"
            direction="out"
            error={errors.me}
          />
        </div>
      </div>

      {/* General Error */}

      {errors.form && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-danger">
          {errors.form}
        </p>
      )}

      {/* ================================== */}
      {/* FOOTER ACTIONS */}
      {/* ================================== */}

      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4 pb-3 md:pt-2 md:pb-0">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>

        <Button type="submit" loading={saving} disabled={saving}>
          <Check size={16} />

          {initial ? "Save Changes" : "Create Reminder"}
        </Button>
      </div>
    </form>
  );
}
