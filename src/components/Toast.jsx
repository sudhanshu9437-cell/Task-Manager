import { useEffect } from "react";
import { Undo2, X } from "lucide-react";

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  return (
    <div className="toast-region" aria-live="polite">
      {toast && (
        <div className="toast" key={toast.id}>
          <span>{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              className="toast-action"
              onClick={() => {
                toast.action.run();
                onClose();
              }}
            >
              <Undo2 aria-hidden />
              {toast.action.label}
            </button>
          )}
          <button type="button" className="icon-btn icon-btn-sm" onClick={onClose} aria-label="Dismiss">
            <X aria-hidden />
          </button>
          <span className="toast-timer" aria-hidden />
        </div>
      )}
    </div>
  );
}
