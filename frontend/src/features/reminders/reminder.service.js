import { mockReminders } from "../../services/mockData";

// ==========================================
// REMINDER TYPES
// ==========================================

export const REMINDER_TYPES = [
  {
    value: "SETTLE_UP",
    label: "Settle-up Nudge",
    description:
      "Remind yourself about people you owe and notify people who owe you.",
    available: true,
    defaults: {
      frequency: "WEEKLY",
      dayOfWeek: 1,
    },
  },
  {
    value: "RECURRING_EXPENSE",
    label: "Recurring Expense",
    description:
      "Get reminders about upcoming recurring bills and shared expenses.",
    available: false,
  },
  {
    value: "SPENDING_REPORT",
    label: "Spending Report",
    description:
      "Receive periodic summaries of your group spending and expenses.",
    available: false,
  },
];

// ==========================================
// WEEKDAYS
// ==========================================

export const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// ==========================================
// TIME UTILITIES
// ==========================================

function formatTime(time = "09:00") {
  const [hours, minutes] = time.split(":").map(Number);

  const suffix = hours >= 12 ? "PM" : "AM";

  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

// ==========================================
// DESCRIBE SCHEDULE
// ==========================================

export function describeSchedule({
  frequency = "DAILY",
  dayOfWeek = 1,
  dayOfMonth = 1,
  time = "09:00",
} = {}) {
  if (frequency === "DAILY") {
    return `Every day at ${formatTime(time)}`;
  }

  if (frequency === "WEEKLY") {
    return `Every ${WEEKDAYS[dayOfWeek]} at ${formatTime(time)}`;
  }

  if (frequency === "MONTHLY") {
    return `Every month on day ${dayOfMonth} at ${formatTime(time)}`;
  }

  return `Every day at ${formatTime(time)}`;
}

// ==========================================
// NEXT REMINDER EXECUTION
// ==========================================

export function nextRun(
  { frequency = "DAILY", dayOfWeek = 1, dayOfMonth = 1, time = "09:00" } = {},
  from = new Date(),
) {
  const [hours, minutes] = time.split(":").map(Number);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return new Date(NaN);
  }

  const next = new Date(from);

  next.setHours(hours, minutes, 0, 0);

  if (frequency === "DAILY") {
    if (next <= from) {
      next.setDate(next.getDate() + 1);
    }
  } else if (frequency === "WEEKLY") {
    const day = Math.min(6, Math.max(0, dayOfWeek));

    const difference = (day - next.getDay() + 7) % 7;

    next.setDate(next.getDate() + difference);

    if (next <= from) {
      next.setDate(next.getDate() + 7);
    }
  } else if (frequency === "MONTHLY") {
    const day = Math.min(28, Math.max(1, dayOfMonth));

    next.setDate(day);

    if (next <= from) {
      next.setMonth(next.getMonth() + 1);
      next.setDate(day);
    }
  }

  return next;
}

// ==========================================
// DESCRIBE REMINDER
// ==========================================

export function describeReminder(reminder) {
  if (reminder.type !== "SETTLE_UP") {
    return "Reminder";
  }

  const directions = [];

  if (reminder.remindOthersEnabled) {
    directions.push("Remind people who owe me");
  }

  if (reminder.remindMeEnabled) {
    directions.push("Remind me about people I owe");
  }

  if (!reminder.remindOthersEnabled && !reminder.remindMeEnabled) {
    if (reminder.direction === "I_OWE") {
      directions.push("Remind me about people I owe");
    } else if (reminder.direction === "OWED_TO_ME") {
      directions.push("Remind people who owe me");
    }
  }

  return directions.length ? directions.join(" and ") : "Settle-up reminder";
}

// ==========================================
// GET REMINDERS
// ==========================================

export function getReminders() {
  return mockReminders.list();
}

// ==========================================
// CREATE REMINDER
// ==========================================

export function createReminder(reminder) {
  return mockReminders.create({
    ...reminder,
    type: "SETTLE_UP",
    enabled: true,
    createdAt: new Date().toISOString(),
  });
}

// ==========================================
// UPDATE REMINDER
// ==========================================

export function updateReminder(id, changes) {
  return mockReminders.update(id, changes);
}

// ==========================================
// DELETE REMINDER
// ==========================================

export function deleteReminder(id) {
  return mockReminders.remove(id);
}
