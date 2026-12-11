import { Suspense, useEffect, useState } from "react";

// Renders children only in the browser (after hydration). Use it for code
// that can't run during the build-time pre-render, e.g. Leaflet maps.
export default function ClientOnly({ children, fallback = null }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? <Suspense fallback={fallback}>{children}</Suspense> : fallback;
}
