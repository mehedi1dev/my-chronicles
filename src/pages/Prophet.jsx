import { useEffect, useMemo, useRef } from "react";
import SEO from "../components/ui/SEO";
import { useT } from "../i18n";
import { seoHtml, seoIndex, mount, unmount } from "./prophet/seerah-app";
import "./prophet/seerah.css";

const SITE = "https://meetmehedi.com";

// "Our Prophet ﷺ" — the Seerah visual roadmap (ported from a stand-alone page).
// The server renders the header, tabs and the Overview panel as static HTML
// (seoHtml) so the page is crawlable and paints instantly; on the client the
// original interactive app takes over the same DOM (mount) — tabs, mind maps,
// maps, the battles timeline, the daily routine clock and the detail drawer.
export default function Prophet() {
  const t = useT();
  const lang = t.lang;
  const root = useRef(null);
  const html = useMemo(() => ({ __html: seoHtml(lang) }), [lang]);
  const index = useMemo(() => ({ __html: seoIndex(lang) }), [lang]);

  // Arabic text is set in Amiri (loaded site-wide from index.html), as in the original.
  useEffect(() => {
    mount(root.current, lang);
    return unmount;
  }, [lang]);

  const title = t("Our Prophet ﷺ — Seerah: A Visual Roadmap of His Life", "আমাদের নবী ﷺ — সীরাত: জীবনের ভিজ্যুয়াল রোডম্যাপ");
  const description = t(
    "The life of Prophet Muhammad ﷺ as an interactive roadmap: six phases from birth to passing, the Hijrah map, every battle and expedition, his daily routine, his family and the Companions — with Qur'an and hadith references.",
    "নবী মুহাম্মদ ﷺ-এর জীবন একটি ইন্টারঅ্যাক্টিভ রোডম্যাপে: জন্ম থেকে ওফাত পর্যন্ত ছয় পর্ব, হিজরতের মানচিত্র, সব যুদ্ধ ও অভিযান, দৈনন্দিন রুটিন, পরিবার ও সাহাবায়ে কেরাম — কুরআন ও হাদীসের রেফারেন্সসহ।"
  );
  const url = SITE + (lang === "bn" ? "/bn" : "") + "/faith/prophet";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: title,
        description,
        inLanguage: lang,
        url,
        mainEntityOfPage: url,
        about: { "@type": "Person", name: "Muhammad ﷺ", alternateName: ["Prophet Muhammad", "নবী মুহাম্মদ ﷺ"] },
        author: { "@type": "Person", name: "S. M. Mehedi", url: SITE },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t("Home", "হোম"), item: SITE + (lang === "bn" ? "/bn" : "/") },
          { "@type": "ListItem", position: 2, name: t("Faith", "বিশ্বাস"), item: SITE + (lang === "bn" ? "/bn" : "") + "/faith" },
          { "@type": "ListItem", position: 3, name: t("Our Prophet ﷺ", "আমাদের নবী ﷺ"), item: url },
        ],
      },
    ],
  };

  return (
    // 68px = the fixed site header, so the section tabs sit right under it
    <div className="relative" style={{ paddingTop: 68 }}>
      <SEO title={title} description={description} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div ref={root} className="seerah" lang={lang} dangerouslySetInnerHTML={html} />
      <div className="seerah" lang={lang}>
        <div className="wrap" style={{ paddingBottom: 40 }} dangerouslySetInnerHTML={index} />
      </div>
    </div>
  );
}
