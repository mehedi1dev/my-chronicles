import { useCallback, useEffect, useState } from "react";

// useState that remembers its value in localStorage.
// Safe for pre-rendered pages: the first render always uses `initial` (so it
// matches the static HTML), the saved value is loaded right after mount, and
// every update is written straight back. Falls back to memory-only state when
// storage is unavailable (private mode, blocked cookies).
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(initial);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) setValue(JSON.parse(raw));
    } catch {
      /* storage unavailable or bad JSON — keep the default */
    }
  }, [key]);

  const update = useCallback(
    (next) =>
      setValue((prev) => {
        const v = typeof next === "function" ? next(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(v));
        } catch {
          /* storage unavailable — keep in memory only */
        }
        return v;
      }),
    [key]
  );

  return [value, update];
}
