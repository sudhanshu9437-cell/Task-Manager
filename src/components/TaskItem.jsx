import { useRef, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CalendarDays, ChevronDown, Flag, GripVertical, ListChecks, Pencil, StickyNote, Trash2 } from "lucide-react";
import Checkbox from "./Checkbox.jsx";
import TaskDetails from "./TaskDetails.jsx";
import { PRIORITIES, categoryColor } from "../lib/tasks.js";
import { dueStatus, formatDue } from "../lib/dates.js";

const cls = (...c) => c.filter(Boolean).join(" ");

export default function TaskItem({ task, now, dragEnabled, actions, onDelete }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    disabled: !dragEnabled,
  });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.text);
  const [expanded, setExpanded] = useState(false);
  const cancelled = useRef(false);

  function startEdit() {
    setDraft(task.text);
    cancelled.current = false;
    setEditing(true);
  }
  function commit() {
    if (cancelled.current) return;
    const value = draft.trim();
    if (value && value !== task.text) actions.update(task.id, { text: value });
    setEditing(false);
  }
  function cancel() {
    cancelled.current = true;
    setEditing(false);
  }

  const status = dueStatus(task, now);
  const subDone = task.subtasks.filter((s) => s.done).length;

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cls(
        "task",
        `prio-${task.priority}`,
        task.completed && "is-done",
        isDragging && "is-dragging",
        expanded && "is-expanded"
      )}
    >
      <div className="task-row">
        {dragEnabled && (
          <button
            type="button"
            ref={setActivatorNodeRef}
            className="drag-handle"
            aria-label={`Reorder ${task.text}`}
            {...attributes}
            {...listeners}
          >
            <GripVertical aria-hidden />
          </button>
        )}

        <Checkbox
          checked={task.completed}
          priority={task.priority}
          label={task.completed ? `Mark "${task.text}" as not done` : `Mark "${task.text}" as done`}
          onChange={() => actions.toggle(task.id)}
        />

        <div className="task-body">
          {editing ? (
            <input
              className="task-edit"
              value={draft}
              autoFocus
              maxLength={300}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commit}
              onKeyDown={(e) => {
                if (e.key === "Enter") commit();
                if (e.key === "Escape") {
                  e.stopPropagation();
                  cancel();
                }
              }}
              aria-label="Edit task text"
            />
          ) : (
            <span className="task-text" onDoubleClick={startEdit} title="Double-click to edit">
              {task.text}
            </span>
          )}

          <div className="task-meta">
            {status && (
              <span className={`badge due-${status}`}>
                <CalendarDays aria-hidden />
                {status === "overdue" && <span className="sr-only">Overdue:</span>}
                {formatDue(task, now)}
              </span>
            )}
            {task.priority !== "none" && (
              <span className={`badge badge-prio prio-${task.priority}`}>
                <Flag aria-hidden />
                {PRIORITIES[task.priority].label}
              </span>
            )}
            {task.category && (
              <span className="badge badge-tag">
                <span className="dot" style={{ background: categoryColor(task.category) }} aria-hidden />
                {task.category}
              </span>
            )}
            {task.subtasks.length > 0 && (
              <span className="badge" title="Subtasks done">
                <ListChecks aria-hidden />
                {subDone}/{task.subtasks.length}
              </span>
            )}
            {task.notes.trim() && (
              <span className="badge" title="Has notes">
                <StickyNote aria-hidden />
                <span className="sr-only">Has notes</span>
              </span>
            )}
          </div>
        </div>

        <div className="task-actions">
          <button type="button" className="icon-btn" onClick={startEdit} aria-label={`Edit ${task.text}`}>
            <Pencil aria-hidden />
          </button>
          <button
            type="button"
            className={cls("icon-btn", "expand-btn", expanded && "is-open")}
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-label={expanded ? "Hide details" : "Show details"}
          >
            <ChevronDown aria-hidden />
          </button>
          <button type="button" className="icon-btn danger" onClick={onDelete} aria-label={`Delete ${task.text}`}>
            <Trash2 aria-hidden />
          </button>
        </div>
      </div>

      {expanded && <TaskDetails task={task} actions={actions} />}
    </li>
  );
}
