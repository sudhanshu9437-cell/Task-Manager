import { Bell, BellOff, BellRing, Download, Menu, Moon, Search, Sun, Upload, X } from "lucide-react";

export default function Header({ searchRef, query, onQuery, theme, onToggleTheme, onMenu, onExport, onImport, reminders }) {
  const { permission, request } = reminders;
  const bell =
    permission === "granted"
      ? { icon: <BellRing aria-hidden />, label: "Reminders are on", onClick: undefined }
      : permission === "denied"
        ? { icon: <BellOff aria-hidden />, label: "Reminders are blocked in your browser settings", onClick: undefined }
        : { icon: <Bell aria-hidden />, label: "Turn on due-date reminders", onClick: request };

  return (
    <header className="topbar">
      <button type="button" className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu">
        <Menu aria-hidden />
      </button>

      <label className="search">
        <Search aria-hidden />
        <input
          ref={searchRef}
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search tasks"
          aria-label="Search tasks"
        />
        {query ? (
          <button type="button" className="icon-btn icon-btn-sm" onClick={() => onQuery("")} aria-label="Clear search">
            <X aria-hidden />
          </button>
        ) : (
          <kbd aria-hidden>/</kbd>
        )}
      </label>

      <div className="topbar-actions">
        {permission !== "unsupported" && (
          <button
            type="button"
            className={`icon-btn${permission === "granted" ? " is-on" : ""}`}
            onClick={bell.onClick}
            aria-label={bell.label}
            title={bell.label}
            aria-disabled={!bell.onClick}
          >
            {bell.icon}
          </button>
        )}
        <button type="button" className="icon-btn" onClick={onExport} aria-label="Export tasks" title="Export tasks (JSON)">
          <Download aria-hidden />
        </button>
        <label className="icon-btn" title="Import tasks (JSON)">
          <Upload aria-hidden />
          <span className="sr-only">Import tasks</span>
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImport(file);
              e.target.value = "";
            }}
          />
        </label>
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          title={theme === "dark" ? "Light theme" : "Dark theme"}
        >
          {theme === "dark" ? <Sun aria-hidden /> : <Moon aria-hidden />}
        </button>
      </div>
    </header>
  );
}
