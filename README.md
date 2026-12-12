# Task Manager

A task manager built with **React + Vite**. It saves everything in the browser (localStorage), works offline, and can be installed as an app.

## Live demo

https://sudhanshu9437-cell.github.io/Task-Manager/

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

## Deployment

Every push to `main` runs `.github/workflows/static.yml`, which builds the app (`npm ci` and `npm run build`) and publishes the `dist/` folder to GitHub Pages. In the repository settings, **Settings → Pages → Source** must be set to **GitHub Actions**.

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

## Built with

- **React 19**: UI components and state
- **Vite**: dev server and production build
- **dnd-kit**: drag-and-drop reordering
- **Lucide**: icons
- **localStorage**: data saved in the browser
- **Service worker and web manifest**: offline support and install as an app

## License

This project is open source and free to use for personal and educational purposes.
