export default function formatDate(value, options = {}) {
  if (!value) return "";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  });
}

function startOfDay(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

// "Today", "Yesterday", or a short date like "8 Dec".
export function relativeDay(value) {
  if (!value) return "";

  const diff = Math.round((startOfDay(new Date()) - startOfDay(value)) / 86400000);

  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";

  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

// Stable key for grouping a feed by calendar day.
export function dayKey(value) {
  return startOfDay(value).toISOString();
}

// "10 Dec 2026" — zero-padded day like the Activity design.
export function longDate(value) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
