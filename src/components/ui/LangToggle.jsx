import { useLocation } from "react-router-dom";
import { useLang, useLangSwitch, otherLangUrl } from "../../i18n";

// EN | বাং switch. Each language has its own URL (/career vs /bn/career) with
// its own pre-rendered page for search engines. Clicking switches in place,
// without a reload; it's still a real link, so it can be opened in a new tab.
// The choice is remembered for the next visit.
export default function LangToggle({ className = "" }) {
  const lang = useLang();
  const { pathname, search, hash } = useLocation();
  const target = otherLangUrl(lang, pathname, search, hash);
  const switchLang = useLangSwitch();

  const go = (e) => {
    // Let ctrl/cmd/shift/middle-click open the link normally.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    try {
      window.localStorage.setItem("lang", lang === "bn" ? "en" : "bn");
    } catch {
      /* storage unavailable */
    }
    switchLang(target);
  };

  return (
    <a
      href={target}
      onClick={go}
      hrefLang={lang === "bn" ? "en" : "bn"}
      aria-label={lang === "bn" ? "Switch to English" : "বাংলায় দেখুন"}
      className={`relative flex h-9 items-center rounded-full border border-current/15 bg-current/5 p-1 text-xs font-semibold ${className}`}
    >
      <span className={`rounded-full px-2 py-1 transition-colors ${lang === "en" ? "bg-[var(--color-amber)] text-[var(--color-ink)]" : "opacity-60"}`}>EN</span>
      <span className={`rounded-full px-2 py-1 transition-colors ${lang === "bn" ? "bg-[var(--color-amber)] text-[var(--color-ink)]" : "opacity-60"}`}>বাং</span>
    </a>
  );
}
