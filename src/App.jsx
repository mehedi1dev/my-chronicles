import { Suspense, lazy, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Cursor from "./components/ui/Cursor";
import ScrollProgress from "./components/ui/ScrollProgress";
import BackToTop from "./components/ui/BackToTop";
import CommandPalette from "./components/ui/CommandPalette";
import FloatingSocial from "./components/ui/FloatingSocial";
import NavProgress, { PageLoader } from "./components/ui/NavProgress";
import { useKonamiCode } from "./hooks/useKonamiCode";
import { otherFeatures } from "./data/others";

// Home stays eager for the fastest possible first paint on the landing page.
import Home from "./pages/Home";
// Everything else is code-split. Pages are also pre-rendered to static HTML at
// build time (scripts/prerender.mjs), so every URL shows content instantly.
const Education = lazy(() => import("./pages/Education"));
const Career = lazy(() => import("./pages/Career"));
const Travels = lazy(() => import("./pages/Travels"));
const Faith = lazy(() => import("./pages/Faith"));
const Extras = lazy(() => import("./pages/Others"));
const GamePlay = lazy(() => import("./pages/others/GamePlay"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
      return;
    }
    // /career#projects — wait for the (possibly lazy) page to render, then scroll to the section.
    let tries = 0;
    const t = setInterval(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el || ++tries > 40) {
        clearInterval(t);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 50);
    return () => clearInterval(t);
  }, [pathname, hash]);
  return null;
}

// Old /others/... links (before the menu was renamed) → /extras/...
function LegacyExtrasRedirect() {
  const { pathname, search } = useLocation();
  return <Navigate to={pathname.replace(/^\/others/, "/extras") + search} replace />;
}

function KonamiEasterEgg() {
  const active = useKonamiCode();
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          className="fixed bottom-6 left-1/2 z-[300] -translate-x-1/2 rounded-full px-6 py-3 font-mono text-sm shadow-2xl"
          style={{ background: "var(--color-amber)", color: "var(--color-ink)" }}
        >
          🎮 Konami activated — you found the easter egg, fellow developer.
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <>
      <Cursor />
      <ScrollProgress />
      <NavProgress />
      <CommandPalette />
      <FloatingSocial />
      <KonamiEasterEgg />
      <Navbar />
      <ScrollToTop />
      <main>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/education" element={<Education />} />
            <Route path="/career" element={<Career />} />
            <Route path="/pastimes" element={<Travels />} />
            <Route path="/faith" element={<Faith />} />
            <Route path="/contact" element={<Contact />} />

            <Route path="/extras" element={<Extras />} />
            {otherFeatures.map((f) => (
              <Route key={f.id} path={f.path} element={<f.Component />} />
            ))}
            <Route path="/extras/games/:gameId" element={<GamePlay />} />

            {/* old URLs */}
            <Route path="/travels" element={<Navigate to="/pastimes" replace />} />
            <Route path="/works" element={<Navigate to="/career#projects" replace />} />
            <Route path="/journey" element={<Navigate to="/career#journey" replace />} />
            <Route path="/entertainment" element={<Navigate to="/extras/games" replace />} />
            <Route path="/extras/pomodoro" element={<Navigate to="/extras/focus-clock" replace />} />
            <Route path="/others/*" element={<LegacyExtrasRedirect />} />
            <Route path="/others" element={<Navigate to="/extras" replace />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
