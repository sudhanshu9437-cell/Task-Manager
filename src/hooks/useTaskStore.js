import { useEffect, useMemo, useReducer } from "react";
import { HISTORY_KEY, TASKS_KEY, loadState, saveState } from "../lib/tasks.js";
import { toISODate, todayISO } from "../lib/dates.js";

const mapTask = (state, id, fn) => ({ ...state, tasks: state.tasks.map((t) => (t.id === id ? fn(t) : t)) });
const mapSubtasks = (state, id, fn) => mapTask(state, id, (t) => ({ ...t, subtasks: fn(t.subtasks) }));

function reducer(state, action) {
  switch (action.type) {
    case "hydrate":
      return action.state;

    case "add":
      return { ...state, tasks: [action.task, ...state.tasks] };

    case "update": {
      const patch = { ...action.patch };
      if ("dueDate" in patch || "dueTime" in patch) patch.notified = false;
      if ("dueDate" in patch && !patch.dueDate) patch.dueTime = "";
      return mapTask(state, action.id, (t) => ({ ...t, ...patch }));
    }

    case "toggle": {
      const task = state.tasks.find((t) => t.id === action.id);
      if (!task) return state;
      const completed = !task.completed;
      const history = { ...state.history };
      if (completed) {
        const day = todayISO();
        history[day] = (history[day] || 0) + 1;
      } else if (task.completedAt) {
        const day = toISODate(new Date(task.completedAt));
        if (history[day] > 1) history[day] -= 1;
        else delete history[day];
      }
      return {
        tasks: state.tasks.map((t) =>
          t.id === action.id ? { ...t, completed, completedAt: completed ? Date.now() : null } : t
        ),
        history,
      };
    }

    case "remove": {
      const ids = new Set(action.ids);
      return { ...state, tasks: state.tasks.filter((t) => !ids.has(t.id)) };
    }

    case "restore": {
      // Put deleted tasks back exactly where they were.
      const tasks = [...state.tasks];
      const present = new Set(tasks.map((t) => t.id));
      [...action.items]
        .sort((a, b) => a.index - b.index)
        .forEach(({ task, index }) => {
          if (!present.has(task.id)) tasks.splice(Math.min(index, tasks.length), 0, task);
        });
      return { ...state, tasks };
    }

    case "reorder": {
      // `ids` is the new order of a subset (the visible tasks); fill their old slots in that order.
      const subset = new Set(action.ids);
      const byId = new Map(state.tasks.map((t) => [t.id, t]));
      let i = 0;
      return { ...state, tasks: state.tasks.map((t) => (subset.has(t.id) ? byId.get(action.ids[i++]) : t)) };
    }

    case "import": {
      const present = new Set(state.tasks.map((t) => t.id));
      const fresh = action.tasks.filter((t) => !present.has(t.id));
      const history = { ...state.history };
      for (const [day, n] of Object.entries(action.history)) history[day] = Math.max(history[day] || 0, n);
      return { tasks: [...state.tasks, ...fresh], history };
    }

    case "markNotified": {
      const ids = new Set(action.ids);
      return { ...state, tasks: state.tasks.map((t) => (ids.has(t.id) ? { ...t, notified: true } : t)) };
    }

    case "subtask/add":
      return mapSubtasks(state, action.id, (subs) => [...subs, action.subtask]);
    case "subtask/toggle":
      return mapSubtasks(state, action.id, (subs) =>
        subs.map((s) => (s.id === action.subId ? { ...s, done: !s.done } : s))
      );
    case "subtask/remove":
      return mapSubtasks(state, action.id, (subs) => subs.filter((s) => s.id !== action.subId));

    default:
      return state;
  }
}

export function useTaskStore() {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => saveState(state), [state]);

  // Keep several open tabs in sync.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === TASKS_KEY || e.key === HISTORY_KEY) dispatch({ type: "hydrate", state: loadState() });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const actions = useMemo(
    () => ({
      add: (task) => dispatch({ type: "add", task }),
      update: (id, patch) => dispatch({ type: "update", id, patch }),
      toggle: (id) => dispatch({ type: "toggle", id }),
      remove: (ids) => dispatch({ type: "remove", ids }),
      restore: (items) => dispatch({ type: "restore", items }),
      reorder: (ids) => dispatch({ type: "reorder", ids }),
      importData: (data) => dispatch({ type: "import", ...data }),
      markNotified: (ids) => dispatch({ type: "markNotified", ids }),
      addSubtask: (id, subtask) => dispatch({ type: "subtask/add", id, subtask }),
      toggleSubtask: (id, subId) => dispatch({ type: "subtask/toggle", id, subId }),
      removeSubtask: (id, subId) => dispatch({ type: "subtask/remove", id, subId }),
    }),
    []
  );

  return { tasks: state.tasks, history: state.history, state, actions };
}
