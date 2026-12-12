import { useEffect } from "react";
import { usePersistentState } from "./usePersistentState.js";

const systemTheme = () => (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

export function useTheme() {
  const [saved, setSaved] = usePersistentState("tm.theme", null);
  const theme = saved === "light" || saved === "dark" ? saved : systemTheme();
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  const toggle = () => setSaved(theme === "dark" ? "light" : "dark");
  return [theme, toggle];
}
