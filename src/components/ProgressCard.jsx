export default function ProgressCard({ title, now, done, total, overdue }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  let message;
  if (total === 0) message = "Nothing here yet. Add a task to get started.";
  else if (done === total) message = "All done. Nice work 🎉";
  else if (overdue > 0) message = `${overdue} overdue. Tackle ${overdue === 1 ? "that one" : "those"} first.`;
  else message = `${total - done} to go. You can do it 👍`;

  const r = 30;
  const circumference = 2 * Math.PI * r;

  return (
    <section className="hero">
      <div className="hero-text">
        <p className="hero-date">{now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
        <h1>{title}</h1>
        <p className="hero-msg">{message}</p>
      </div>
      <div
        className={`ring${total > 0 && done === total ? " is-complete" : ""}`}
        role="progressbar"
        aria-label={`${done} of ${total} tasks done`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <svg viewBox="0 0 72 72" aria-hidden>
          <circle className="ring-track" cx="36" cy="36" r={r} />
          <circle
            className="ring-fill"
            cx="36"
            cy="36"
            r={r}
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - pct / 100)}
          />
        </svg>
        <span className="ring-label">
          <strong>{done}</strong>/{total}
        </span>
      </div>
    </section>
  );
}
