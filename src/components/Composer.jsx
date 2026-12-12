import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { CategoryField, DueFields, PriorityField } from "./Fields.jsx";

export default function Composer({ ref, defaults, onAdd }) {
  const [text, setText] = useState("");
  const [dueDate, setDueDate] = useState(defaults.dueDate);
  const [dueTime, setDueTime] = useState("");
  const [priority, setPriority] = useState("none");
  const [category, setCategory] = useState(defaults.category);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  // Switching views changes the defaults (e.g. "Today" pre-fills today's date).
  useEffect(() => {
    setDueDate(defaults.dueDate);
    setCategory(defaults.category);
  }, [defaults.dueDate, defaults.category]);

  function submit(e) {
    e.preventDefault();
    const value = text.trim();
    if (!value) {
      setError("Type a task first.");
      setShake(true);
      ref.current?.focus();
      return;
    }
    onAdd({ text: value, dueDate, dueTime: dueDate ? dueTime : "", priority, category: category.trim() });
    setText("");
    setDueTime("");
    setPriority("none");
    setDueDate(defaults.dueDate);
    setCategory(defaults.category);
    setError("");
  }

  return (
    <form className={`composer${shake ? " shake" : ""}`} onSubmit={submit} onAnimationEnd={() => setShake(false)}>
      <div className="composer-main">
        <input
          ref={ref}
          className="composer-input"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError("");
          }}
          placeholder="Add a task…"
          aria-label="New task"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "composer-error" : undefined}
          maxLength={300}
          autoComplete="off"
        />
        <button type="submit" className="btn-primary" aria-label="Add task">
          <Plus aria-hidden />
          <span>Add</span>
        </button>
      </div>
      <div className="composer-options">
        <DueFields date={dueDate} time={dueTime} onDate={setDueDate} onTime={setDueTime} />
        <PriorityField value={priority} onChange={setPriority} />
        <CategoryField value={category} onChange={setCategory} />
        {error && (
          <span id="composer-error" className="composer-error" role="alert">
            {error}
          </span>
        )}
      </div>
    </form>
  );
}
