// English / Bangla support.
//
// The language comes from the URL: /bn/... is Bangla, everything else is
// English. Each language has its own pre-rendered pages (good for SEO), and
// the router runs with basename "/bn" on Bangla pages, so every existing
// <Link to="/career"> automatically stays inside the current language.
// The EN | বাং toggle switches in place (no reload) — see LangRoot in main.jsx.
//
// In components:
//   const t = useT();
//   t("Career", "ক্যারিয়ার")      -> text for the current language
//   t.tr(item, "desc")            -> item.descBn in Bangla (falls back to item.desc)
//   t.num(2026)                   -> "২০২৬" in Bangla, "2026" in English
//   t.locale                      -> "bn-BD" | "en-GB" for toLocaleDateString
//   t.lang                        -> "bn" | "en"
import { createContext, useContext, useMemo } from "react";

export const LANGS = ["en", "bn"];
export const BN_BASE = "/bn";

// Scroll position at the moment of a language switch, so the scroll manager
// keeps the reader where they were instead of jumping to the top.
export const langSwitchScroll = { y: null };

export const LangContext = createContext("en");
export const useLang = () => useContext(LangContext);

// switchLang(url): go to the same page in the other language without a reload.
// Falls back to a normal page load where no in-app switcher is mounted (SSR).
export const LangSwitchContext = createContext((url) => window.location.assign(url));
export const useLangSwitch = () => useContext(LangSwitchContext);

export const langFromPath = (path = "/") => (path === BN_BASE || path.startsWith(`${BN_BASE}/`) ? "bn" : "en");

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
export const toBnDigits = (v) => String(v).replace(/\d/g, (d) => BN_DIGITS[d]);

// Same page in the other language: "/career" <-> "/bn/career".
export function otherLangUrl(lang, pathname, search = "", hash = "") {
  const clean = pathname === "/" ? "" : pathname;
  return (lang === "bn" ? clean || "/" : `${BN_BASE}${clean}`) + search + hash;
}

export function makeT(lang) {
  const t = (en, bn) => (lang === "bn" && bn != null && bn !== "" ? bn : en);
  t.lang = lang;
  t.locale = lang === "bn" ? "bn-BD" : "en-GB";
  t.num = (v) => (lang === "bn" ? toBnDigits(v) : String(v));
  t.tr = (obj, field) => {
    if (!obj) return undefined;
    const bn = obj[`${field}Bn`];
    return lang === "bn" && bn != null && bn !== "" ? bn : obj[field];
  };
  return t;
}

export function useT() {
  const lang = useLang();
  return useMemo(() => makeT(lang), [lang]);
}
