import { startTransition, useCallback, useEffect, useState } from "react";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { LangContext, LangSwitchContext, langFromPath, langSwitchScroll, BN_BASE } from "./i18n";

// Switching language without a reload: put the other-language URL in the
// address bar, then let the router pick it up (via a popstate event) in the
// same render as the new language and basename. The route itself doesn't
// change (/career stays /career under /bn), so the page stays mounted: scroll
// position, timers and form input survive — only the text changes. Each URL
// still has its own pre-rendered HTML, so search engines see both languages.
export default function LangRoot({ initialLang }) {
  const [lang, setLang] = useState(initialLang);

  const switchLang = useCallback((url) => {
    const next = langFromPath(new URL(url, window.location.origin).pathname);
    langSwitchScroll.y = window.scrollY;
    const idx = (window.history.state?.idx ?? 0) + 1;
    window.history.pushState({ usr: null, key: Math.random().toString(36).slice(2, 10), idx }, "", url);
    window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
    startTransition(() => setLang(next));
  }, []);

  // Back / forward across languages: follow the URL. Both this update and the
  // router's are transitions from the same event, so they render together.
  useEffect(() => {
    const onPop = () => startTransition(() => setLang(langFromPath(window.location.pathname)));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <LangSwitchContext.Provider value={switchLang}>
      <LangContext.Provider value={lang}>
        <BrowserRouter basename={lang === "bn" ? BN_BASE : undefined}>
          <App />
        </BrowserRouter>
      </LangContext.Provider>
    </LangSwitchContext.Provider>
  );
}
