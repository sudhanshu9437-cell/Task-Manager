import { CalendarDays, Clock, Flag, Hash, X } from "lucide-react";
import { PRIORITIES } from "../lib/tasks.js";
import { formatDue } from "../lib/dates.js";

const cls = (...c) => c.filter(Boolean).join(" ");

/** Chip-styled date picker (+ time once a date is set). */
export function DueFields({ date, time, onDate, onTime }) {
  return (
    <>
      <label className={cls("chip", date && "chip-set")} title="Due date">
        <CalendarDays aria-hidden />
        <span className="chip-text">{date ? formatDue({ dueDate: date }) : "Due date"}</span>
        <input
          type="date"
          className="chip-native"
          value={date}
          onChange={(e) => onDate(e.target.value)}
          aria-label="Due date"
        />
      </label>
      {date && (
        <>
          <label className={cls("chip", time && "chip-set")} title="Due time">
            <Clock aria-hidden />
            <input
              type="time"
              className="chip-input chip-time"
              value={time}
              onChange={(e) => onTime(e.target.value)}
              aria-label="Due time"
            />
          </label>
          <button type="button" className="chip chip-icon" onClick={() => onDate("")} aria-label="Remove due date">
            <X aria-hidden />
          </button>
        </>
      )}
    </>
  );
}

export function PriorityField({ value, onChange }) {
  return (
    <label className={cls("chip", value !== "none" && `chip-prio prio-${value}`)} title="Priority">
      <Flag aria-hidden />
      <select className="chip-select" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Priority">
        {Object.entries(PRIORITIES).map(([key, p]) => (
          <option key={key} value={key}>
            {key === "none" ? "Priority" : p.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function CategoryField({ value, onChange, listId = "category-suggestions" }) {
  return (
    <label className={cls("chip", value && "chip-set")} title="Category">
      <Hash aria-hidden />
      <input
        className="chip-input chip-category"
        list={listId}
        value={value}
        placeholder="Category"
        maxLength={30}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Category"
      />
    </label>
  );
}

export function CategorySuggestions({ names, id = "category-suggestions" }) {
  return (
    <datalist id={id}>
      {names.map((n) => (
        <option key={n} value={n} />
      ))}
    </datalist>
  );
}
