const pad = (n) => String(n).padStart(2, "0");

/** Local calendar date as "YYYY-MM-DD" (never UTC, so it matches the user's day). */
export const toISODate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => toISODate(new Date());

export function parseISODate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

/** Whole days from a to b (both "YYYY-MM-DD"); rounding absorbs DST shifts. */
export function daysBetween(aISO, bISO) {
  return Math.round((parseISODate(bISO) - parseISODate(aISO)) / 86400000);
}

function withTime(iso, hhmm) {
  const d = parseISODate(iso);
  const [h, m] = hhmm.split(":").map(Number);
  d.setHours(h, m, 0, 0);
  return d;
}

/** When the task stops being on time: its due time, or the end of its due day. */
export function dueAt(task) {
  if (!task.dueDate) return null;
  return withTime(task.dueDate, task.dueTime || "23:59");
}

/** When to send the reminder: the due time, or 9:00 on the due day. */
export function reminderAt(task) {
  if (!task.dueDate) return null;
  return withTime(task.dueDate, task.dueTime || "09:00");
}

/** "overdue" | "today" | "tomorrow" | "upcoming" | "done" | null */
export function dueStatus(task, now = new Date()) {
  if (!task.dueDate) return null;
  if (task.completed) return "done";
  const diff = daysBetween(toISODate(now), task.dueDate);
  if (diff < 0 || (diff === 0 && task.dueTime && dueAt(task) < now)) return "overdue";
  if (diff === 0) return "today";
  if (diff === 1) return "tomorrow";
  return "upcoming";
}

export function formatTime(hhmm) {
  const d = withTime("2000-01-01", hhmm);
  return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export function formatDue(task, now = new Date()) {
  const date = parseISODate(task.dueDate);
  const diff = daysBetween(toISODate(now), task.dueDate);
  let label;
  if (diff === 0) label = "Today";
  else if (diff === 1) label = "Tomorrow";
  else if (diff === -1) label = "Yesterday";
  else if (diff > 1 && diff < 7) label = date.toLocaleDateString(undefined, { weekday: "long" });
  else
    label = date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
    });
  return task.dueTime ? `${label}, ${formatTime(task.dueTime)}` : label;
}

export function formatDateTime(ms) {
  return new Date(ms).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
