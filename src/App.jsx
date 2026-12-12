import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Header from "./components/Header.jsx";
import ProgressCard from "./components/ProgressCard.jsx";
import Composer from "./components/Composer.jsx";
import Toolbar from "./components/Toolbar.jsx";
import TaskList from "./components/TaskList.jsx";
import EmptyState from "./components/EmptyState.jsx";
import Toast from "./components/Toast.jsx";
import { CategorySuggestions } from "./components/Fields.jsx";
import { useTaskStore } from "./hooks/useTaskStore.js";
import { usePersistentState } from "./hooks/usePersistentState.js";
import { useTheme } from "./hooks/useTheme.js";
import { useReminders } from "./hooks/useReminders.js";
import {
  DEFAULT_CATEGORIES,
  SORTS,
  categoriesFrom,
  createTask,
  inView,
  isOverdue,
  matchesQuery,
  matchesStatus,
  parseImport,
  serializeExport,
  sortTasks,
  viewTitle,
} from "./lib/tasks.js";
import { toISODate } from "./lib/dates.js";

const isTyping = (el) =>
  el instanceof HTMLElement && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));

export default function App() {
  const { tasks, history, state, actions } = useTaskStore();
  const [theme, toggleTheme] = useTheme();
  const [view, setView] = usePersistentState("tm.view", "all");
  const [status, setStatus] = usePersistentState("tm.status", "all");
  const [savedSort, setSort] = usePersistentState("tm.sort", "manual");
  const sort = savedSort in SORTS ? savedSort : "manual";
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const searchRef = useRef(null);
  const composerRef = useRef(null);
  const reminders = useReminders(tasks, actions.markNotified);

  // Re-evaluate "Today" / "Overdue" every minute (and across midnight).
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const categories = useMemo(() => categoriesFrom(tasks), [tasks]);

  // A category view disappears when its last task is deleted or re-categorised.
  const activeView = view.startsWith("cat:") && !categories.some((c) => `cat:${c.name}` === view) ? "all" : view;

  const viewTasks = useMemo(() => tasks.filter((t) => inView(t, activeView, now)), [tasks, activeView, now]);
  const visible = useMemo(
    () => sortTasks(viewTasks.filter((t) => matchesStatus(t, status) && matchesQuery(t, query)), sort),
    [viewTasks, status, query, sort]
  );

  const counts = {
    all: viewTasks.length,
    active: viewTasks.filter((t) => !t.completed).length,
    completed: viewTasks.filter((t) => t.completed).length,
  };
  const overdueInView = viewTasks.filter((t) => isOverdue(t, now)).length;
  const overdueTotal = tasks.filter((t) => isOverdue(t, now)).length;
  const activeIn = (v) => tasks.filter((t) => !t.completed && inView(t, v, now)).length;
  const viewCounts = { all: activeIn("all"), today: activeIn("today"), upcoming: activeIn("upcoming") };

  const suggestions = useMemo(
    () => [...new Set([...categories.map((c) => c.name), ...DEFAULT_CATEGORIES])],
    [categories]
  );

  const today = toISODate(now);
  const composerDefaults = useMemo(
    () => ({
      dueDate: activeView === "today" ? today : "",
      category: activeView.startsWith("cat:") ? activeView.slice(4) : "",
    }),
    [activeView, today]
  );

  const closeToast = useCallback(() => setToast(null), []);

  const deleteTasks = useCallback(
    (ids, message) => {
      const idSet = new Set(ids);
      const items = tasks.map((task, index) => ({ task, index })).filter(({ task }) => idSet.has(task.id));
      if (!items.length) return;
      actions.remove(ids);
      setToast({ id: Date.now(), message, action: { label: "Undo", run: () => actions.restore(items) } });
    },
    [tasks, actions]
  );

  function clearCompleted() {
    const ids = viewTasks.filter((t) => t.completed).map((t) => t.id);
    deleteTasks(ids, `Cleared ${ids.length} completed ${ids.length === 1 ? "task" : "tasks"}`);
  }

  function addTask(fields) {
    actions.add(createTask(fields));
    if (status === "completed") setStatus("all");
  }

  function exportTasks() {
    const blob = new Blob([serializeExport(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tasks-${today}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setToast({ id: Date.now(), message: `Exported ${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}` });
  }

  async function importTasks(file) {
    try {
      const data = parseImport(await file.text());
      const present = new Set(tasks.map((t) => t.id));
      const added = data.tasks.filter((t) => !present.has(t.id)).length;
      actions.importData(data);
      setToast({
        id: Date.now(),
        message: added ? `Imported ${added} ${added === 1 ? "task" : "tasks"}` : "No new tasks in that file",
      });
    } catch {
      setToast({ id: Date.now(), message: "That file isn't a valid task export" });
    }
  }

  // Keyboard shortcuts: N = new task, / = search, Esc = clear search / close menu.
  useEffect(() => {
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Escape") {
        if (document.activeElement === searchRef.current) {
          setQuery("");
          searchRef.current.blur();
        } else if (isTyping(document.activeElement)) {
          document.activeElement.blur();
        }
        setSidebarOpen(false);
        return;
      }
      if (isTyping(e.target)) return;
      if (e.key === "/") {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        composerRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="app">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        view={activeView}
        onView={setView}
        viewCounts={viewCounts}
        overdueCount={overdueTotal}
        categories={categories}
        history={history}
        now={now}
      />
      {sidebarOpen && <div className="scrim" onClick={() => setSidebarOpen(false)} aria-hidden />}

      <main className="main">
        <Header
          searchRef={searchRef}
          query={query}
          onQuery={setQuery}
          theme={theme}
          onToggleTheme={toggleTheme}
          onMenu={() => setSidebarOpen(true)}
          onExport={exportTasks}
          onImport={importTasks}
          reminders={reminders}
        />

        <div className="content">
          <ProgressCard
            title={viewTitle(activeView)}
            now={now}
            done={counts.completed}
            total={counts.all}
            overdue={overdueInView}
          />
          <Composer ref={composerRef} defaults={composerDefaults} onAdd={addTask} />
          <Toolbar
            status={status}
            onStatus={setStatus}
            counts={counts}
            sort={sort}
            onSort={setSort}
            onClearCompleted={clearCompleted}
          />
          {visible.length ? (
            <TaskList
              tasks={visible}
              now={now}
              dragEnabled={sort === "manual" && !query.trim()}
              actions={actions}
              onDelete={deleteTasks}
            />
          ) : (
            <EmptyState query={query.trim()} status={status} view={activeView} hasTasksInView={counts.all > 0} />
          )}
          {sort !== "manual" && visible.length > 1 && (
            <p className="hint">Sorted by {SORTS[sort].toLowerCase()}. Choose "My order" to drag tasks around.</p>
          )}
        </div>
      </main>

      <CategorySuggestions names={suggestions} />
      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
