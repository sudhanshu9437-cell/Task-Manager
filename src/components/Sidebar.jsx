import { CalendarDays, CalendarRange, Inbox, X } from "lucide-react";
import StatsPanel from "./StatsPanel.jsx";
import { categoryColor } from "../lib/tasks.js";

function NavItem({ active, onClick, icon, label, count, alert }) {
  return (
    <li>
      <button type="button" className={`nav-item${active ? " is-active" : ""}`} onClick={onClick} aria-current={active ? "page" : undefined}>
        {icon}
        <span className="nav-label">{label}</span>
        {count > 0 && <span className={`nav-count${alert ? " is-alert" : ""}`}>{count}</span>}
      </button>
    </li>
  );
}

export default function Sidebar({ open, onClose, view, onView, viewCounts, overdueCount, categories, history, now }) {
  const pick = (v) => {
    onView(v);
    onClose();
  };
  return (
    <aside className={`sidebar${open ? " is-open" : ""}`} aria-label="Navigation">
      <div className="brand">
        <img src="./icon.svg" alt="" width="28" height="28" />
        <span>Task Manager</span>
        <button type="button" className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu">
          <X aria-hidden />
        </button>
      </div>

      <nav className="nav">
        <ul>
          <NavItem active={view === "all"} onClick={() => pick("all")} icon={<Inbox aria-hidden />} label="All tasks" count={viewCounts.all} />
          <NavItem
            active={view === "today"}
            onClick={() => pick("today")}
            icon={<CalendarDays aria-hidden />}
            label="Today"
            count={viewCounts.today}
            alert={overdueCount > 0}
          />
          <NavItem
            active={view === "upcoming"}
            onClick={() => pick("upcoming")}
            icon={<CalendarRange aria-hidden />}
            label="Upcoming"
            count={viewCounts.upcoming}
          />
        </ul>

        <p className="nav-heading">Categories</p>
        {categories.length ? (
          <ul>
            {categories.map((c) => (
              <NavItem
                key={c.name}
                active={view === `cat:${c.name}`}
                onClick={() => pick(`cat:${c.name}`)}
                icon={<span className="dot dot-lg" style={{ background: categoryColor(c.name) }} aria-hidden />}
                label={c.name}
                count={c.active}
              />
            ))}
          </ul>
        ) : (
          <p className="nav-empty">Give a task a category and it shows up here.</p>
        )}
      </nav>

      <StatsPanel history={history} now={now} />

      <p className="shortcuts">
        <kbd>N</kbd> new task <kbd>/</kbd> search <kbd>Esc</kbd> cancel
      </p>
    </aside>
  );
}
