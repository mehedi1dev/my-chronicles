import { useCallback, useSyncExternalStore } from "react";

// The <html class="dark"> attribute is the single source of truth for the
// theme. A tiny inline script in index.html sets it before first paint (no
// flash), and every component reading this hook stays in sync automatically.
const subscribe = (onChange) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};
const getSnapshot = () => (document.documentElement.classList.contains("dark") ? "dark" : "light");
// Light is the default theme, so pre-rendered HTML matches it; a saved dark
// choice is picked up right after hydration.
const getServerSnapshot = () => "light";

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleTheme = useCallback(() => {
    const next = getSnapshot() === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      window.localStorage.setItem("theme", next);
    } catch {
      /* storage unavailable */
    }
  }, []);

  return { theme, toggleTheme };
}
