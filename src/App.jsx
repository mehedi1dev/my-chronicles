import { Suspense, lazy, useEffect } from "react";
import { Routes, Route, Navigate, useLocation, useNavigationType } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { langSwitchScroll } from "./i18n";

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
const PAGES = {
  education: () => import("./pages/Education"),
  career: () => import("./pages/Career"),
  travels: () => import("./pages/Travels"),
  faith: () => import("./pages/Faith"),
  extras: () => import("./pages/Others"),
  contact: () => import("./pages/Contact"),
};
const Education = lazy(PAGES.education);
const Career = lazy(PAGES.career);
const Travels = lazy(PAGES.travels);
const Faith = lazy(PAGES.faith);
const Extras = lazy(PAGES.extras);
const GamePlay = lazy(() => import("./pages/others/GamePlay"));
const Contact = lazy(PAGES.contact);
// Large (the full Seerah dataset), so it is not in the background prefetch list.
const Prophet = lazy(() => import("./pages/Prophet"));

// After the first page has settled, quietly download the main pages in the
// background so clicking a menu link opens them instantly (no loader, no pause).
// Skipped when the visitor has "data saver" on.
function usePrefetchPages() {
  useEffect(() => {
    if (navigator.connection?.saveData) return;
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1));
    const id = setTimeout(() => idle(() => Object.values(PAGES).forEach((load) => load().catch(() => {}))), 2500);
    return () => clearTimeout(id);
  }, []);
}
const NotFound = lazy(() => import("./pages/NotFound"));

// Remembered scroll position per history entry, so Back/Forward return to the
// same place on the page instead of the top.
const scrollPositions = new Map();
// While a position is being restored the page may briefly be shorter (e.g. a
// language switch re-rendering), which clamps scrollY; don't save that.
let restoring = false;

function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

  // Keep saving where we are on the current entry.
  useEffect(() => {
    const save = () => !restoring && scrollPositions.set(key, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      save();
      window.removeEventListener("scroll", save);
    };
  }, [key]);

  useEffect(() => {
    // Language switch: same page, other language — stay where the reader is.
    const fromLangSwitch = langSwitchScroll.y !== null;
    if (fromLangSwitch) {
      scrollPositions.set(key, langSwitchScroll.y);
      langSwitchScroll.y = null;
    }
    // Back / Forward (and language switch): restore the saved position once the page is tall enough.
    if ((navType === "POP" || fromLangSwitch) && scrollPositions.has(key)) {
      const y = scrollPositions.get(key);
      let tries = 0;
      restoring = true;
      const t = setInterval(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        if (max >= y || ++tries > 40) {
          clearInterval(t);
          window.scrollTo({ top: y, behavior: "instant" in window ? "instant" : "auto" });
          restoring = false;
        }
      }, 25);
      return () => {
        clearInterval(t);
        restoring = false;
      };
    }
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash, key]);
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
  usePrefetchPages();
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
            <Route path="/faith/prophet" element={<Prophet />} />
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
