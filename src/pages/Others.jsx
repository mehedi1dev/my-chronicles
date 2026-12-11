import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Search, X } from "lucide-react";
import SEO from "../components/ui/SEO";
import PageHero from "../components/ui/PageHero";
import { otherFeatures, OTHER_GROUPS, GROUP_LABELS } from "../data/others";
import { useT } from "../i18n";
import { games } from "../data/games";

// Everything searchable: each tool plus each individual game.
const SEARCH_ITEMS = [
  ...otherFeatures,
  ...games.map((g) => ({
    id: `game-${g.id}`, group: "Games", title: g.title, titleBn: g.titleBn, desc: g.desc, descBn: g.descBn, icon: g.icon, color: g.color,
    path: `/extras/games/${g.id}`, extra: `game play ${g.category}`,
  })),
];

const normalize = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ");

// Title on the left, icon on the right. On hover the whole card takes the icon's tint.
function Card({ f, i }) {
  const t = useT();
  const tint = `color-mix(in srgb, ${f.color} 18%, transparent)`;
  return (
    <motion.div
      className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-0.75rem)]"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(i, 8) * 0.04 }}
      whileHover={{ y: -6 }}
    >
      <Link to={f.path} className="glass group relative block h-full overflow-hidden rounded-2xl border-current/10 p-5">
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" style={{ background: tint }} />
        <div className="relative flex items-start justify-between gap-3">
          <p className="flex min-w-0 items-center gap-1 pt-2.5 font-display text-base font-semibold leading-snug">
            {t.tr(f, "title")}
            <ArrowUpRight size={15} className="shrink-0 opacity-0 transition-opacity group-hover:opacity-70" />
          </p>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors" style={{ background: tint }}>
            <f.icon size={19} style={{ color: f.color }} />
          </div>
        </div>
        <p className="relative mt-2 text-sm opacity-65">{t.tr(f, "desc")}</p>
      </Link>
    </motion.div>
  );
}

export default function Extras() {
  const t = useT();
  const [query, setQuery] = useState("");
  const input = useRef(null);

  // Press "/" anywhere on the page to jump to search.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement?.tagName)) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo(() => {
    const words = normalize(query).split(/\s+/).filter(Boolean);
    if (!words.length) return null;
    return SEARCH_ITEMS.filter((f) => {
      const hay = normalize(`${f.title} ${f.desc} ${f.group} ${f.titleBn || ""} ${f.descBn || ""} ${GROUP_LABELS[f.group]?.bn || ""} ${f.extra || ""}`);
      return words.every((w) => hay.includes(w));
    });
  }, [query]);

  return (
    <>
      <SEO
        title={t("Extras — Free Tools & Games", "Extras — ফ্রি টুলস ও গেমস")}
        description={t(
          "Free tools by S. M. Mehedi: Bangladesh holiday calendar, sehri & iftar timetable, land converter, games, spin the wheel, typing test, Focus Clock (Pomodoro, stopwatch, timer), age and BMI calculators, QR code and password generators, image compressor, color contrast checker, Markdown editor.",
          "এস. এম. মেহেদীর ফ্রি টুলস: বাংলাদেশের ছুটির ক্যালেন্ডার, সেহরি ও ইফতারের সময়সূচি, জমির মাপ রূপান্তর, গেমস, চাকা ঘোরানো, টাইপিং টেস্ট, ফোকাস ঘড়ি (Pomodoro, স্টপওয়াচ, টাইমার), বয়স ও BMI ক্যালকুলেটর, QR কোড ও পাসওয়ার্ড জেনারেটর, ছবি কমপ্রেসর, রঙের কনট্রাস্ট চেকার।"
        )}
      />
      <PageHero
        eyebrow={t("Extras", "এক্সট্রা")}
        title={t("Little tools & extras", "ছোট ছোট টুলস আর এক্সট্রা")}
        subtitle={t(
          "A growing shelf of small, useful things — a new one lands here every so often.",
          "ছোট কিন্তু কাজের জিনিসের এক বাড়তে থাকা তাক — মাঝে মাঝেই এখানে নতুন কিছু যোগ হয়।"
        )}
        theme="tools"
      />

      <section className="px-5 pb-28 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="relative mx-auto -mt-4 mb-12 max-w-xl">
            <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              ref={input}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("Search tools & games…", "টুলস ও গেমস খুঁজুন…")}
              aria-label={t("Search tools and games", "টুলস ও গেমস খুঁজুন")}
              className="glass w-full rounded-full border border-current/15 py-3.5 pl-11 pr-20 text-sm outline-none focus:border-[var(--color-amber)]"
            />
            {query ? (
              <button onClick={() => setQuery("")} aria-label={t("Clear search", "খোঁজা মুছুন")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 opacity-60 hover:bg-current/10 hover:opacity-100">
                <X size={15} />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded border border-current/20 px-1.5 font-mono text-[11px] opacity-50 sm:block">/</kbd>
            )}
          </div>

          {results ? (
            <div>
              <p className="mb-4 text-center font-mono text-xs uppercase tracking-[0.25em] opacity-60">
                {t(
                  `${results.length} result${results.length === 1 ? "" : "s"} for “${query.trim()}”`,
                  `“${query.trim()}” — ${t.num(results.length)}টি ফলাফল`
                )}
              </p>
              {results.length ? (
                <div className="flex flex-wrap justify-center gap-4">
                  {results.map((f, i) => <Card key={f.id} f={f} i={i} />)}
                </div>
              ) : (
                <p className="rounded-2xl border border-dashed border-current/15 p-10 text-center text-sm opacity-60">
                  {t(
                    "Nothing matches yet — try “calendar”, “qr”, “snake” or “sehri”.",
                    "কিছু মিলল না — “ক্যালেন্ডার”, “qr”, “snake” বা “সেহরি” লিখে দেখুন।"
                  )}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-12">
              {OTHER_GROUPS.map((group) => {
                const items = otherFeatures.filter((f) => f.group === group);
                if (!items.length) return null;
                return (
                  <div key={group}>
                    <p className="mb-4 text-center font-mono text-xs uppercase tracking-[0.25em] opacity-60">{t(GROUP_LABELS[group]?.en || group, GROUP_LABELS[group]?.bn)}</p>
                    <div className="flex flex-wrap justify-center gap-4">
                      {items.map((f, i) => <Card key={f.id} f={f} i={i} />)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
