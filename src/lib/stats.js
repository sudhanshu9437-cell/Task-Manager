import { addDays, toISODate } from "./dates.js";

/** The last 7 days, oldest first, with how many tasks were completed each day. */
export function lastSevenDays(history, now = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(now, i - 6);
    const iso = toISODate(date);
    return {
      iso,
      isToday: i === 6,
      short: date.toLocaleDateString(undefined, { weekday: "narrow" }),
      full: date.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" }),
      count: history[iso] || 0,
    };
  });
}

/** Consecutive days with at least one completion. Today still counts as "alive" until it ends. */
export function currentStreak(history, now = new Date()) {
  let day = now;
  if (!history[toISODate(day)]) day = addDays(day, -1);
  let streak = 0;
  while (history[toISODate(day)]) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
}
