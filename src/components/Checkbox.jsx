import { Check } from "lucide-react";

export default function Checkbox({ checked, onChange, label, priority = "none", small = false }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      className={`check prio-${priority}${small ? " check-sm" : ""}${checked ? " is-checked" : ""}`}
      onClick={onChange}
    >
      <Check aria-hidden strokeWidth={3} />
    </button>
  );
}
