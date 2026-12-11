import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { imdbUrl } from "../../data/fun";
import GlassCard from "./GlassCard";
import { useT } from "../../i18n";

// IMDb-style rating badge that links to the title's IMDb page.
export function ImdbBadge({ imdb, small = false }) {
  const t = useT();
  if (!imdb?.rating) return null;
  const note = t.tr(imdb, "note");
  return (
    <a
      href={imdbUrl(imdb.id)}
      target="_blank"
      rel="noreferrer"
      title={t(`IMDb rating${note ? ` (${note})` : ""} — open on IMDb`, `IMDb রেটিং${note ? ` (${note})` : ""} — IMDb-তে খুলুন`)}
      className={`inline-flex shrink-0 items-center gap-1 rounded-md font-bold text-black transition-transform hover:scale-105 ${small ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs"}`}
      style={{ background: "#f5c518" }}
    >
      <span className="font-black tracking-tight">IMDb</span>
      <span>{imdb.rating.toFixed(1)}</span>
    </a>
  );
}

// Poster: loads by URL (set in db/fun.json). Logos use imageFit: "contain" so they
// aren't cropped, on imageBg (default near-black). If an image ever fails to load, a coloured title cover is shown.
function Poster({ item }) {
  const t = useT();
  const [failed, setFailed] = useState(false);
  if (item.image && !failed) {
    const contain = item.imageFit === "contain";
    return (
      <img
        src={item.image}
        alt={t(`${item.title} poster`, `${item.title} পোস্টার`)}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        // CORS mode without credentials: Wikimedia allows it, and it keeps its tracking cookie off the page.
        crossOrigin={/(^|\.)wikimedia\.org$/.test(new URL(item.image, "https://x").hostname) ? "anonymous" : undefined}
        onError={() => setFailed(true)}
        className={`h-full w-full ${contain ? "object-contain p-2" : "object-cover"}`}
        style={contain ? { background: item.imageBg || "#0b0b0b" } : undefined}
      />
    );
  }
  return (
    <div
      className="flex h-full w-full flex-col justify-end p-2 text-white"
      style={{ background: "linear-gradient(160deg, var(--color-coral), color-mix(in srgb, var(--color-violet) 70%, black))" }}
    >
      {item.titleBn && <p className="text-sm font-semibold leading-tight">{item.titleBn}</p>}
      <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wide opacity-80">{item.title}</p>
    </div>
  );
}

// One card for a movie, series, anime, book or game. Every card has the same fixed
// height: long text is clamped, and a series' episode/game list swaps in for the
// description (via the "N games" toggle) instead of making the card taller.
export default function MediaCard({ item, index = 0 }) {
  const t = useT();
  const [showList, setShowList] = useState(false);
  const credit = item.credit;
  const creditNames = (t.lang === "bn" && credit?.namesBn) || credit?.names || [];
  const tags = (t.tr(item, "tags") || []).slice(0, 3);
  const second = item.titleBn || t.tr(item, "subtitle");
  const meta = [t.tr(item, "type"), item.year && t.num(item.year)].filter(Boolean).join(" · ");
  const series = item.series?.length ? item.series : null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: Math.min(index, 6) * 0.04 }}
      className="min-w-0"
    >
      <GlassCard className="flex h-[216px] gap-3.5 overflow-hidden border-current/10 p-3 sm:gap-4">
        <div className="w-[104px] shrink-0 overflow-hidden rounded-xl bg-current/5 sm:w-[120px]">
          <Poster item={item} />
        </div>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-1">
          <div className="min-w-0">
            <h3 className="truncate font-display text-base font-semibold leading-snug" title={item.title}>{item.title}</h3>
            {second && <p className="truncate text-xs opacity-60" title={second}>{second}</p>}
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            {series ? (
              <button
                type="button"
                onClick={() => setShowList((s) => !s)}
                aria-expanded={showList}
                className="flex shrink-0 items-center gap-0.5 rounded-full border border-current/20 py-px pl-2 pr-1.5 font-semibold transition-colors hover:bg-current/10"
              >
                {t.tr(item, "type")} <ChevronDown size={12} className={`transition-transform ${showList ? "rotate-180" : ""}`} />
              </button>
            ) : null}
            <span className="min-w-0 flex-1 truncate opacity-55">{series ? item.year && t.num(item.year) : meta}</span>
            <ImdbBadge imdb={item.imdb} />
          </div>

          {credit && (
            <p className="flex min-w-0 gap-1 text-xs" title={`${t.tr(credit, "label")} ${creditNames.join(", ")}`}>
              <span className="shrink-0 opacity-55">{t.tr(credit, "label")}</span>
              <span className="min-w-0 truncate font-medium">{creditNames.join(t(" & ", " ও "))}</span>
            </p>
          )}

          {series && showList ? (
            <ul className="mt-0.5 min-h-0 flex-1 divide-y divide-current/10 overflow-y-auto overscroll-contain rounded-lg border border-current/10 text-xs">
              {series.map((g) => (
                <li key={g.title} className="flex items-center justify-between gap-2 px-2 py-1">
                  <span className="min-w-0 truncate"><span className="font-medium">{g.title}</span> <span className="opacity-50">{t.num(g.year)}</span></span>
                  <ImdbBadge imdb={g.imdb} small />
                </li>
              ))}
            </ul>
          ) : (
            <>
              {item.desc && <p className="line-clamp-3 text-[13px] leading-relaxed opacity-75" title={t.tr(item, "desc")}>{t.tr(item, "desc")}</p>}
              {tags.length > 0 && (
                <div className="mt-auto flex gap-1.5 overflow-hidden pt-1">
                  {tags.map((tag) => (
                    <span key={tag} className="min-w-0 truncate rounded-full bg-current/5 px-2 py-0.5 font-mono text-[10px] opacity-70">#{tag}</span>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </GlassCard>
    </motion.div>
  );
}
