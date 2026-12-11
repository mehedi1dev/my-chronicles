import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

// Thin top loading bar for page changes. A navigation starts when the URL path changes
// (pushState / replaceState / back-forward) and ends when the new page has rendered
// (useLocation updates after the lazy page is ready). Only shown if it takes > 150 ms.
let patched = false;
function patchHistory() {
  if (patched || typeof window === "undefined") return;
  patched = true;
  for (const fn of ["pushState", "replaceState"]) {
    const orig = history[fn];
    history[fn] = function (state, title, url) {
      const from = location.pathname;
      const result = orig.apply(this, arguments);
      if (url != null && location.pathname !== from) window.dispatchEvent(new Event("navstart"));
      return result;
    };
  }
  window.addEventListener("popstate", () => window.dispatchEvent(new Event("navstart")));
}

export function PageLoader() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center" role="status" aria-live="polite">
      <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-current/15 border-t-[var(--color-amber)]" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export default function NavProgress() {
  const { pathname } = useLocation();
  const [state, setState] = useState("idle"); // idle | loading | done
  const timer = useRef(null);

  useEffect(() => {
    patchHistory();
    const start = () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setState("loading"), 150);
    };
    window.addEventListener("navstart", start);
    return () => window.removeEventListener("navstart", start);
  }, []);

  // New page rendered: finish the bar.
  useEffect(() => {
    clearTimeout(timer.current);
    setState((s) => (s === "loading" ? "done" : "idle"));
    const id = setTimeout(() => setState("idle"), 400);
    return () => clearTimeout(id);
  }, [pathname]);

  if (state === "idle") return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[300] h-[3px]" aria-hidden>
      <div
        className="h-full rounded-r-full shadow-[0_0_8px_var(--color-amber)]"
        style={{
          background: "var(--color-amber)",
          width: state === "done" ? "100%" : "85%",
          opacity: state === "done" ? 0 : 1,
          transition: state === "done" ? "width 0.2s ease-out, opacity 0.3s 0.15s" : "width 8s cubic-bezier(0.1, 0.7, 0.2, 1)",
          animation: state === "loading" ? "navgrow 8s cubic-bezier(0.1, 0.7, 0.2, 1)" : undefined,
        }}
      />
      <style>{"@keyframes navgrow{from{width:0}to{width:85%}}"}</style>
    </div>
  );
}
