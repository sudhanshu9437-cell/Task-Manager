import { ArrowUpDown } from "lucide-react";
import { SORTS } from "../lib/tasks.js";

const STATUSES = [
  ["all", "All"],
  ["active", "Active"],
  ["completed", "Completed"],
];

export default function Toolbar({ status, onStatus, counts, sort, onSort, onClearCompleted }) {
  return (
    <div className="toolbar">
      <div className="segmented" role="group" aria-label="Show">
        {STATUSES.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={status === key}
            className={status === key ? "is-active" : ""}
            onClick={() => onStatus(key)}
          >
            {label}
            <span className="count">{counts[key]}</span>
          </button>
        ))}
      </div>
      <div className="toolbar-right">
        {counts.completed > 0 && (
          <button type="button" className="text-btn" onClick={onClearCompleted}>
            Clear completed
          </button>
        )}
        <label className="sort">
          <ArrowUpDown aria-hidden />
          <span className="sr-only">Sort by</span>
          <select value={sort} onChange={(e) => onSort(e.target.value)}>
            {Object.entries(SORTS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
