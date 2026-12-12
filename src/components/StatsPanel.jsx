import { Flame } from "lucide-react";
import { currentStreak, lastSevenDays } from "../lib/stats.js";

export default function StatsPanel({ history, now }) {
  const days = lastSevenDays(history, now);
  const weekTotal = days.reduce((sum, d) => sum + d.count, 0);
  const streak = currentStreak(history, now);
  const max = Math.max(1, ...days.map((d) => d.count));

  return (
    <section className="stats" aria-label="Your progress">
      <div className="stat-tiles">
        <div className="stat">
          <span className="stat-value">
            <Flame aria-hidden className={streak ? "flame-on" : ""} />
            {streak}
          </span>
          <span className="stat-label">day streak</span>
        </div>
        <div className="stat">
          <span className="stat-value">{weekTotal}</span>
          <span className="stat-label">done in 7 days</span>
        </div>
      </div>
      <figure className="mini-chart">
        <figcaption>Tasks completed, last 7 days</figcaption>
        <ul className="bars">
          {days.map((d) => (
            <li
              key={d.iso}
              className={`bar-col${d.isToday ? " is-today" : ""}`}
              tabIndex={0}
              aria-label={`${d.full}: ${d.count} completed`}
            >
              <span className="bar-track">
                {d.count > 0 && <span className="bar" style={{ height: `${(d.count / max) * 100}%` }} />}
              </span>
              <span className="bar-label" aria-hidden>
                {d.short}
              </span>
              <span className="bar-tip" aria-hidden>
                {d.full}
                <strong>
                  {d.count} {d.count === 1 ? "task" : "tasks"}
                </strong>
              </span>
            </li>
          ))}
        </ul>
      </figure>
    </section>
  );
}
