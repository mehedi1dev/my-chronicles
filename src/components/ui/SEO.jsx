import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { ssrHead } from "../../utils/ssrHead";
import { useLang, BN_BASE } from "../../i18n";

const SITE_URL = "https://meetmehedi.com";
const SITE_NAME = { en: "S. M. Mehedi", bn: "এস. এম. মেহেদী" };
const DEFAULT_TITLE = {
  en: "S. M. Mehedi — Full Stack Developer Portfolio | Dhaka, Bangladesh",
  bn: "এস. এম. মেহেদী — ফুল স্ট্যাক ডেভেলপার পোর্টফোলিও | ঢাকা, বাংলাদেশ",
};

const enUrl = (p) => SITE_URL + (p === "/" ? "/" : p.replace(/\/+$/, ""));
const bnUrl = (p) => SITE_URL + BN_BASE + (p === "/" ? "" : p.replace(/\/+$/, ""));

function buildHead({ title, description, noindex, pathname, lang }) {
  return {
    lang,
    title: title ? `${title} — ${SITE_NAME[lang]}` : DEFAULT_TITLE[lang],
    description,
    url: lang === "bn" ? bnUrl(pathname) : enUrl(pathname),
    alternates: { en: enUrl(pathname), bn: bnUrl(pathname) },
    locale: lang === "bn" ? "bn_BD" : "en_US",
    robots: noindex ? "noindex, follow" : "index, follow",
  };
}

// Per-page SEO — title, description, canonical URL, language alternates
// (hreflang) and social tags. Pages pass text already in the current language.
//   title    — page name; " — S. M. Mehedi" is appended. Omit on the home page.
//   noindex  — keep a page (e.g. 404) out of search results.
export default function SEO({ title, description, noindex = false }) {
  const { pathname } = useLocation(); // without the /bn basename
  const lang = useLang();

  if (import.meta.env.SSR) Object.assign(ssrHead, buildHead({ title, description, noindex, pathname, lang }));

  useEffect(() => {
    const head = buildHead({ title, description, noindex, pathname, lang });
    document.title = head.title;
    document.documentElement.lang = lang;

    const setMeta = (name, content, attr = "name") => {
      if (!content) return;
      let tag = document.querySelector(`meta[${attr}="${name}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attr, name);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", content);
    };
    const setLink = (selector, attrs) => {
      let el = document.head.querySelector(selector);
      if (!el) {
        el = document.createElement("link");
        document.head.appendChild(el);
      }
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    };

    setLink('link[rel="canonical"]', { rel: "canonical", href: head.url });
    setLink('link[rel="alternate"][hreflang="en"]', { rel: "alternate", hreflang: "en", href: head.alternates.en });
    setLink('link[rel="alternate"][hreflang="bn"]', { rel: "alternate", hreflang: "bn", href: head.alternates.bn });
    setLink('link[rel="alternate"][hreflang="x-default"]', { rel: "alternate", hreflang: "x-default", href: head.alternates.en });

    setMeta("robots", head.robots);
    setMeta("og:url", head.url, "property");
    setMeta("og:title", head.title, "property");
    setMeta("og:locale", head.locale, "property");
    setMeta("og:site_name", SITE_NAME[lang], "property");
    setMeta("twitter:title", head.title);
    if (description) {
      setMeta("description", description);
      setMeta("og:description", description, "property");
      setMeta("twitter:description", description);
    }
  }, [title, description, noindex, pathname, lang]);

  return null;
}
