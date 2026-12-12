import { useState } from "react";
import { Plus, X } from "lucide-react";
import Checkbox from "./Checkbox.jsx";
import { CategoryField, DueFields, PriorityField } from "./Fields.jsx";
import { newId } from "../lib/tasks.js";
import { formatDateTime } from "../lib/dates.js";

export default function TaskDetails({ task, actions }) {
  const [subText, setSubText] = useState("");
  const update = (patch) => actions.update(task.id, patch);

  function addSubtask(e) {
    e.preventDefault();
    const text = subText.trim();
    if (!text) return;
    actions.addSubtask(task.id, { id: newId(), text, done: false });
    setSubText("");
  }

  return (
    <div className="details">
      <textarea
        className="details-notes"
        value={task.notes}
        onChange={(e) => update({ notes: e.target.value })}
        placeholder="Add notes…"
        aria-label="Notes"
        rows={2}
      />

      <div className="details-fields">
        <DueFields
          date={task.dueDate}
          time={task.dueTime}
          onDate={(dueDate) => update({ dueDate })}
          onTime={(dueTime) => update({ dueTime })}
        />
        <PriorityField value={task.priority} onChange={(priority) => update({ priority })} />
        <CategoryField value={task.category} onChange={(category) => update({ category: category.trimStart() })} />
      </div>

      <div className="subtasks">
        <p className="details-label">Subtasks</p>
        {task.subtasks.length > 0 && (
          <ul className="subtask-list">
            {task.subtasks.map((s) => (
              <li key={s.id} className={`subtask${s.done ? " is-done" : ""}`}>
                <Checkbox small checked={s.done} label={s.text} onChange={() => actions.toggleSubtask(task.id, s.id)} />
                <span className="subtask-text">{s.text}</span>
                <button
                  type="button"
                  className="icon-btn icon-btn-sm danger"
                  onClick={() => actions.removeSubtask(task.id, s.id)}
                  aria-label={`Delete subtask ${s.text}`}
                >
                  <X aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
        <form className="subtask-add" onSubmit={addSubtask}>
          <Plus aria-hidden />
          <input
            value={subText}
            onChange={(e) => setSubText(e.target.value)}
            placeholder="Add a subtask"
            aria-label="New subtask"
            maxLength={200}
          />
        </form>
      </div>

      <p className="details-foot">
        Created {formatDateTime(task.createdAt)}
        {task.completedAt && ` · Completed ${formatDateTime(task.completedAt)}`}
      </p>
    </div>
  );
}
