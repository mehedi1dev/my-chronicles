import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Star, ExternalLink, Mountain, Waves, Droplet, CloudRain, Building2, Landmark, FerrisWheel, Ship, Trees, Plane } from "lucide-react";
import { BN_MONTHS } from "../../data/travels";
import { useT } from "../../i18n";

const CATEGORY = {
  hills: { icon: Mountain, color: "var(--tx-teal)" },
  mountain: { icon: Mountain, color: "var(--tx-teal)" },
  heritage: { icon: Landmark, color: "var(--tx-amber)" },
  park: { icon: FerrisWheel, color: "var(--tx-violet)" },
  sea: { icon: Waves, color: "#3b82f6" },
  lake: { icon: Droplet, color: "#3b82f6" },
  river: { icon: Ship, color: "#3b82f6" },
  waterfall: { icon: CloudRain, color: "var(--tx-teal)" },
  countryside: { icon: Trees, color: "#22a06b" },
  city: { icon: Building2, color: "var(--tx-coral)" },
};

const monthOf = (iso, lang) => {
  if (!iso) return "";
  const [y, m] = iso.split("-").map(Number);
  if (lang === "bn") return BN_MONTHS[(m || 1) - 1];
  return new Date(y, (m || 1) - 1, 1).toLocaleDateString("en-US", { month: "short" });
};

// "See all travels" — every trip grouped by year, newest first.
export default function TravelAllModal({ stories }) {
  const t = useT();
  const [onlyFav, setOnlyFav] = useState(false);

  const list = useMemo(
    () => [...stories].filter((s) => !onlyFav || s.favorite).sort((a, b) => (b.visitedOn || "").localeCompare(a.visitedOn || "")),
    [stories, onlyFav]
  );
  const byYear = useMemo(() => {
    const groups = [];
    for (const s of list) {
      const y = (s.visitedOn || "").slice(0, 4) || "—";
      if (!groups.length || groups.at(-1).year !== y) groups.push({ year: y, items: [] });
      groups.at(-1).items.push(s);
    }
    return groups;
  }, [list]);

  const years = stories.map((s) => (s.visitedOn || "").slice(0, 4)).filter(Boolean).sort();
  const favCount = stories.filter((s) => s.favorite).length;

  return (
    <div>
      {/* header */}
      <div className="pr-10">
        <p className="flex items-center gap-2 font-display text-2xl font-bold"><Plane size={20} style={{ color: "var(--tx-amber)" }} /> {t("All my travels", "আমার সব ভ্রমণ")}</p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[
            [t.num(stories.length), t("places", "জায়গা")],
            [years.length ? t.num(`${years[0]}–${years.at(-1).slice(2)}`) : "—", t("years", "বছর")],
            [t.num(favCount), t("favourites", "প্রিয়")],
          ].map(([v, l]) => (
            <div key={l} className="rounded-2xl bg-current/5 px-2 py-2.5">
              <p className="font-display text-lg font-bold leading-none">{v}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider opacity-55">{l}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        {[[false, t("All trips", "সব সফর")], [true, t("★ Favourites", "★ প্রিয়")]].map(([v, l]) => (
          <button
            key={l}
            onClick={() => setOnlyFav(v)}
            aria-pressed={onlyFav === v}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              onlyFav === v ? "border-transparent bg-[var(--color-amber)] text-[var(--color-ink)]" : "border-current/15 opacity-75 hover:bg-current/10"
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      {/* year groups */}
      <div className="mt-5 space-y-6">
        {byYear.map((g) => (
          <div key={g.year} className="grid grid-cols-[52px_1fr] gap-3">
            <div className="relative">
              <p className="sticky top-0 font-display text-lg font-bold leading-none" style={{ color: "var(--tx-amber)" }}>{t.num(g.year)}</p>
              <span className="absolute bottom-0 left-4 top-7 w-px bg-current/15" />
            </div>
            <div className="space-y-2.5">
              {g.items.map((s, i) => {
                const cat = CATEGORY[s.category] || { icon: MapPin, color: "var(--tx-coral)" };
                return (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="rounded-2xl border border-current/10 bg-current/[0.03] p-3"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ background: `color-mix(in srgb, ${cat.color} 16%, transparent)` }}>
                        <cat.icon size={16} style={{ color: cat.color }} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 font-display text-sm font-semibold leading-snug">
                          <span className="truncate">{t.tr(s, "name") || t.tr(s, "title")}</span>
                          {s.favorite && <Star size={12} className="shrink-0" fill="#e0a100" color="#e0a100" aria-label={t("Favourite", "প্রিয়")} />}
                        </p>
                        <p className="flex flex-wrap items-center gap-x-2 text-[11px] opacity-55">
                          <span className="flex items-center gap-1"><MapPin size={10} /> {s.area ? t.tr(s, "area") : t.tr(s, "location")}</span>
                          <span>· {monthOf(s.visitedOn, t.lang)}</span>
                        </p>
                      </div>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed opacity-70">{t.tr(s, "experience")}</p>
                    {s.lat && (
                      <a
                        href={`https://www.google.com/maps?q=${s.lat},${s.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium"
                        style={{ color: "var(--tx-teal)" }}
                      >
                        {t("Open in Maps", "ম্যাপে খুলুন")} <ExternalLink size={10} />
                      </a>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
