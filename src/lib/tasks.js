import { daysBetween, dueAt, toISODate } from "./dates.js";

export const TASKS_KEY = "tm.tasks.v2";
export const HISTORY_KEY = "tm.history.v1";

export const PRIORITIES = {
  high: { label: "High", rank: 0 },
  medium: { label: "Medium", rank: 1 },
  low: { label: "Low", rank: 2 },
  none: { label: "No priority", rank: 3 },
};

export const DEFAULT_CATEGORIES = ["Personal", "Work", "Shopping", "Health", "Study"];

export const SORTS = {
  manual: "My order",
  due: "Due date",
  priority: "Priority",
  newest: "Newest first",
  alpha: "A → Z",
};

export function newId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function createTask(fields = {}) {
  return {
    id: newId(),
    text: "",
    notes: "",
    completed: false,
    createdAt: Date.now(),
    completedAt: null,
    dueDate: "",
    dueTime: "",
    priority: "none",
    category: "",
    subtasks: [],
    notified: false,
    ...fields,
  };
}

const str = (v) => (typeof v === "string" ? v : "");
const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isTime = (v) => typeof v === "string" && /^\d{2}:\d{2}$/.test(v);

/** Turns anything (stored, imported) into a valid task, or null if it has no text. */
export function normalizeTask(raw) {
  if (!raw || typeof raw.text !== "string" || !raw.text.trim()) return null;
  const completed = Boolean(raw.completed);
  return createTask({
    id: typeof raw.id === "string" && raw.id ? raw.id : newId(),
    text: raw.text.trim(),
    notes: str(raw.notes),
    completed,
    createdAt: Number.isFinite(raw.createdAt) ? raw.createdAt : Date.now(),
    completedAt: completed ? (Number.isFinite(raw.completedAt) ? raw.completedAt : Date.now()) : null,
    dueDate: isDate(raw.dueDate) ? raw.dueDate : "",
    dueTime: isDate(raw.dueDate) && isTime(raw.dueTime) ? raw.dueTime : "",
    priority: raw.priority in PRIORITIES ? raw.priority : "none",
    category: str(raw.category).trim(),
    subtasks: Array.isArray(raw.subtasks)
      ? raw.subtasks
          .filter((s) => s && typeof s.text === "string" && s.text.trim())
          .map((s) => ({ id: typeof s.id === "string" ? s.id : newId(), text: s.text.trim(), done: Boolean(s.done) }))
      : [],
    notified: Boolean(raw.notified),
  });
}

function normalizeHistory(raw) {
  const out = {};
  if (raw && typeof raw === "object") {
    for (const [day, n] of Object.entries(raw)) {
      if (isDate(day) && Number.isFinite(n) && n > 0) out[day] = Math.floor(n);
    }
  }
  return out;
}

/** Old version stored plain strings in "myTasks" and ticks in "checkedStates". */
function migrateLegacy() {
  try {
    const legacy = JSON.parse(localStorage.getItem("myTasks") || "null");
    if (!Array.isArray(legacy)) return null;
    const checked = JSON.parse(localStorage.getItem("checkedStates") || "{}");
    return legacy
      .filter((t) => typeof t === "string" && t.trim())
      .map((text) => createTask({ text: text.trim(), completed: Boolean(checked[text]), completedAt: checked[text] ? Date.now() : null }));
  } catch {
    return null;
  }
}

export function loadState() {
  let tasks = null;
  try {
    const raw = JSON.parse(localStorage.getItem(TASKS_KEY) || "null");
    if (Array.isArray(raw)) tasks = raw.map(normalizeTask).filter(Boolean);
  } catch {
    /* corrupted storage: fall through */
  }
  if (!tasks) tasks = migrateLegacy() || [];
  let history = {};
  try {
    history = normalizeHistory(JSON.parse(localStorage.getItem(HISTORY_KEY) || "{}"));
  } catch {
    /* ignore */
  }
  return { tasks, history };
}

export function saveState({ tasks, history }) {
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
}

export function serializeExport(state) {
  return JSON.stringify(
    { app: "task-manager", version: 2, exportedAt: new Date().toISOString(), tasks: state.tasks, history: state.history },
    null,
    2
  );
}

/** Accepts an export file, or a bare array of tasks (objects or strings). Throws on garbage. */
export function parseImport(text) {
  const data = JSON.parse(text);
  const list = Array.isArray(data) ? data : data?.tasks;
  if (!Array.isArray(list)) throw new Error("No tasks found in this file.");
  const tasks = list.map((t) => normalizeTask(typeof t === "string" ? { text: t } : t)).filter(Boolean);
  return { tasks, history: normalizeHistory(Array.isArray(data) ? null : data.history) };
}

// ---------- views, filters, sorting ----------

export function inView(task, view, now) {
  const today = toISODate(now);
  if (view === "today") {
    if (!task.dueDate) return false;
    return task.dueDate === today || (task.dueDate < today && !task.completed);
  }
  if (view === "upcoming") return Boolean(task.dueDate) && task.dueDate > today;
  if (view.startsWith("cat:")) return task.category === view.slice(4);
  return true;
}

export function viewTitle(view) {
  if (view === "today") return "Today";
  if (view === "upcoming") return "Upcoming";
  if (view.startsWith("cat:")) return view.slice(4);
  return "All tasks";
}

export function matchesStatus(task, status) {
  if (status === "active") return !task.completed;
  if (status === "completed") return task.completed;
  return true;
}

export function matchesQuery(task, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [task.text, task.notes, task.category, ...task.subtasks.map((s) => s.text)].some((s) =>
    s.toLowerCase().includes(q)
  );
}

const byDue = (a, b) => {
  const da = dueAt(a);
  const db = dueAt(b);
  if (!da && !db) return 0;
  if (!da) return 1;
  if (!db) return -1;
  return da - db;
};

const COMPARATORS = {
  due: byDue,
  priority: (a, b) => PRIORITIES[a.priority].rank - PRIORITIES[b.priority].rank || byDue(a, b),
  newest: (a, b) => b.createdAt - a.createdAt,
  alpha: (a, b) => a.text.localeCompare(b.text, undefined, { sensitivity: "base" }),
};

/** "manual" keeps the user's order; other sorts also push completed tasks to the bottom. */
export function sortTasks(tasks, sort) {
  const cmp = COMPARATORS[sort];
  if (!cmp) return tasks;
  return [...tasks].sort((a, b) => Number(a.completed) - Number(b.completed) || cmp(a, b));
}

export function categoriesFrom(tasks) {
  const map = new Map();
  for (const t of tasks) {
    if (!t.category) continue;
    const entry = map.get(t.category) || { name: t.category, active: 0 };
    if (!t.completed) entry.active += 1;
    map.set(t.category, entry);
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

const CATEGORY_COLORS = ["#e5484d", "#f76b15", "#e2a336", "#30a46c", "#12a594", "#0090ff", "#6e56cf", "#d6409f"];

/** Stable colour per category name, so a tag keeps its colour everywhere. */
export function categoryColor(name) {
  let h = 0;
  for (const ch of name.toLowerCase()) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return CATEGORY_COLORS[h % CATEGORY_COLORS.length];
}

export function isOverdue(task, now) {
  if (!task.dueDate || task.completed) return false;
  const diff = daysBetween(toISODate(now), task.dueDate);
  return diff < 0 || (diff === 0 && task.dueTime && dueAt(task) < now);
}
