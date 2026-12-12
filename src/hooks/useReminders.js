import { useCallback, useEffect, useState } from "react";
import { reminderAt } from "../lib/dates.js";

const supported = typeof window !== "undefined" && "Notification" in window;

function notify(title, options) {
  try {
    new Notification(title, options);
  } catch {
    // Some mobile browsers only allow notifications through the service worker.
    navigator.serviceWorker?.ready.then((reg) => reg.showNotification(title, options)).catch(() => {});
  }
}

/** Sends a browser notification when a task's reminder time arrives (while the app is open). */
export function useReminders(tasks, markNotified) {
  const [permission, setPermission] = useState(supported ? Notification.permission : "unsupported");

  const request = useCallback(async () => {
    if (!supported) return;
    setPermission(await Notification.requestPermission());
  }, []);

  useEffect(() => {
    if (permission !== "granted") return undefined;
    const check = () => {
      const now = Date.now();
      const due = tasks.filter((t) => !t.completed && !t.notified && t.dueDate && reminderAt(t).getTime() <= now);
      if (!due.length) return;
      const icon = "icon.svg";
      if (due.length <= 3) {
        due.forEach((t) => notify("Task due", { body: t.text, tag: t.id, icon }));
      } else {
        notify(`${due.length} tasks are due`, {
          body: due.slice(0, 3).map((t) => t.text).join(", ") + "…",
          tag: "many-due",
          icon,
        });
      }
      markNotified(due.map((t) => t.id));
    };
    check();
    const timer = setInterval(check, 30000);
    return () => clearInterval(timer);
  }, [tasks, permission, markNotified]);

  return { permission, request };
}
