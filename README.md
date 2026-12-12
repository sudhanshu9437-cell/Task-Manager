<<<<<<< HEAD
# Task Manager

A task manager built with **React + Vite**. It saves everything in the browser (localStorage), works offline, and can be installed as an app.

## Features

- **Tasks:** add, edit inline (double-click or ✏️), complete, and delete with **Undo**
- **Due dates and times:** "Today", "Tomorrow" and **Overdue** badges
- **Priorities** (High / Medium / Low): a coloured checkbox and a stripe on the left of each task
- **Categories:** free-text tags with suggestions; each category gets its own list in the sidebar
- **Subtasks and notes** in each task's details panel
- **Views:** All tasks, Today (due today plus overdue), Upcoming, and one per category
- **Filters:** All / Active / Completed, plus **search** across text, notes, categories and subtasks
- **Sorting:** your own order (drag and drop with mouse, touch or keyboard), due date, priority, newest, A–Z
- **Clear completed**, with Undo
- **Progress:** a progress ring for the current view, a day streak, and a chart of the last 7 days
- **Light and dark themes** (follows your system setting until you choose one)
- **Reminders:** browser notifications when a task is due (while the app is open)
- **Export / import** your tasks as JSON for backup
- **Keyboard shortcuts:** `N` new task · `/` search · `Esc` cancel or clear
- **Installable PWA** that works offline (in production builds)
- **Responsive:** sidebar on desktop, slide-out drawer on mobile
- Tasks from the old version of this app are **migrated automatically**

## Getting started

```bash
npm install
npm run dev       # start the dev server at http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the production build locally
```

## Project structure

```
src/
  App.jsx                 top-level state wiring, shortcuts, import/export
  components/             Sidebar, Header, Composer, TaskList, TaskItem, TaskDetails, ...
  hooks/
    useTaskStore.js       reducer: the single source of truth for tasks and history
    useReminders.js       due-date notifications
    useTheme.js           light/dark theme
    usePersistentState.js useState that is saved to localStorage
  lib/
    tasks.js              task model, validation, storage, filtering and sorting
    dates.js              local-date helpers and due-date labels
    stats.js              streak and 7-day history
public/
  sw.js                   service worker (offline support)
  manifest.webmanifest    PWA manifest
```

Each task is an object with a unique `id`, and every action works by updating one array (`tasks`). Counts and progress are calculated from that array, never tracked by hand.
=======
# ✅ Task Manager

A simple, responsive **Task Manager** web app built with vanilla HTML, CSS, and JavaScript. It lets you add, edit, delete, and track tasks — with full persistence via `localStorage` so your tasks and their checked states survive page refreshes.

---

## 🌐 Live Demo

https://sudhanshu9437-cell.github.io/Task-Manager/

---

## 📸 Preview

```
┌─────────────────────────────────────┐
│  Task Manager          You can do it│
│  ░░░░░░░░░░░░░░░░░░░  [  2/5  ]     │
├─────────────────────────────────────┤
│  [ Add a new task...          ] [+]  │
├─────────────────────────────────────┤
│  ☑  Buy groceries          ✏️  🗑️   │
│  ☐  Read 10 pages          ✏️  🗑️   │
└─────────────────────────────────────┘
```

---

## ✨ Features

- **Add tasks** — type and click `+` or press Enter
- **Edit tasks** — click the ✏️ pen icon to edit inline
- **Delete tasks** — click the 🗑️ trash icon to remove
- **Check/uncheck tasks** — mark tasks as complete
- **Progress bar** — live visual progress (0% → 100%)
- **Score card** — shows `completed / total` count
- **Motivational message** — updates on task completion
- **Persistent storage** — tasks and checked states saved in `localStorage`
- **Fully responsive** — works on desktop, tablet, and mobile

---

## 🗂️ Project Structure

```
task-manager/
│
├── index.html       # App markup and layout
├── style.css        # Styling and responsive media queries
└── script.js        # All app logic and localStorage handling
```

---

---

## 🧠 How It Works

### Adding a Task
Type in the input field and click `+`. The task is appended to the list and saved to `localStorage`.

### Editing a Task
Click the ✏️ icon — the task text loads back into the input field. Edit it and click `+` to save the update.

### Deleting a Task
Click the 🗑️ icon. The task is removed from the DOM and from `localStorage`, including its checked state.

### Persistence (localStorage)
Two keys are used:

| Key | Value | Purpose |
|-----|-------|---------|
| `myTasks` | `JSON array of strings` | Stores all task texts |
| `checkedStates` | `JSON object {task: true}` | Stores which tasks are checked |

On page load, `getLocalStorage()` reads both keys and restores the full state — tasks AND their checked/unchecked state.

---

## 📱 Responsive Breakpoints

| Screen Size | Behaviour |
|-------------|-----------|
| `> 1024px` | Full layout, `width: 40%` container |
| `≤ 1024px` | Tablet: wider container, smaller progress bar |
| `≤ 768px` | Header and scorecard stack vertically |
| `≤ 480px` | Mobile: compact spacing, smaller fonts and buttons |

---

## 🛠️ Built With

- **HTML5** — semantic structure
- **CSS3** — flexbox, media queries, glassmorphism styling
- **Vanilla JavaScript** — DOM manipulation, event listeners
- **localStorage API** — client-side data persistence
- **Font Awesome 6** — icons for edit and delete buttons

---

## 🐛 Known Limitations

- Tasks with identical text share the same `localStorage` key in `checkedStates`, so checking one will check the other (since they are stored by task text as key).
- No drag-and-drop reordering support yet.
- No due dates or priority levels.

---

## 🔮 Future Improvements

- [ ] Due date support
- [ ] Task priority (High / Medium / Low)
- [ ] Drag-and-drop reordering
- [ ] Dark/light theme toggle
- [ ] Filter tasks (All / Active / Completed)

---

## 📄 License

This project is open source and free to use for personal and educational purposes.
>>>>>>> 6f54ca85fd4c70626ba015ae9d29b7c9744dbb60
