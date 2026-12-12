import { CircleCheckBig, PartyPopper, SearchX, Sparkles } from "lucide-react";

export default function EmptyState({ query, status, view, hasTasksInView }) {
  let icon = <Sparkles aria-hidden />;
  let title = "No tasks yet";
  let text = "Add your first task above. Press N any time to jump there.";

  if (query) {
    icon = <SearchX aria-hidden />;
    title = "No matches";
    text = `Nothing matches "${query}".`;
  } else if (status === "completed") {
    icon = <CircleCheckBig aria-hidden />;
    title = "Nothing completed yet";
    text = "Finished tasks will show up here.";
  } else if (status === "active" && hasTasksInView) {
    icon = <PartyPopper aria-hidden />;
    title = "All caught up";
    text = "Every task here is done.";
  } else if (view === "today") {
    title = "Nothing due today";
    text = "Enjoy the free time, or plan something.";
  } else if (view === "upcoming") {
    title = "Nothing scheduled";
    text = "Tasks with a future due date appear here.";
  }

  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <p className="empty-title">{title}</p>
      <p className="empty-text">{text}</p>
    </div>
  );
}
