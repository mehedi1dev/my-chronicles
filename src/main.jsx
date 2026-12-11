import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { MotionGlobalConfig } from "framer-motion";
import "./index.css";
import LangRoot from "./LangRoot.jsx";
import { langFromPath } from "./i18n";

// Language comes from the URL: /bn/... is Bangla. On Bangla pages the router
// runs under basename "/bn", so every internal link stays in Bangla.
const initialLang = langFromPath(window.location.pathname);
document.documentElement.lang = initialLang;

const container = document.getElementById("root");
const app = (
  <StrictMode>
    <LangRoot initialLang={initialLang} />
  </StrictMode>
);

// Pre-rendered pages already contain the HTML — hydrate it instead of
// re-rendering from scratch. The fallback shell (spa.html) is empty.
if (container.firstElementChild) {
  // The page is already visible (a small CSS rule in the pre-rendered HTML
  // keeps animated content shown). Make entrance animations instant while
  // React takes over, so nothing blinks out and fades back in. Normal
  // animations resume on the first interaction or shortly after load.
  MotionGlobalConfig.instantAnimations = true;
  const events = ["pointerdown", "keydown", "wheel", "touchstart"];
  const resume = () => {
    MotionGlobalConfig.instantAnimations = false;
    document.getElementById("ssr-reveal")?.remove();
    events.forEach((e) => window.removeEventListener(e, resume, true));
  };
  events.forEach((e) => window.addEventListener(e, resume, { capture: true, passive: true }));
  window.addEventListener("load", () => setTimeout(resume, 1500), { once: true });

  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
