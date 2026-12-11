import { useEffect, useState } from "react";

// Current time that is safe for pre-rendered pages: it is `null` during the
// build-time render and the first browser render (so the HTML matches and
// hydration has no mismatch), then becomes the real Date right after mount
// and ticks every `intervalMs`. Components show a placeholder while it's null.
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}
