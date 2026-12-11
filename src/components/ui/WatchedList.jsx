import { useState } from "react";
import { Popcorn } from "lucide-react";
import MediaCard from "./MediaCard";
import TwoRowGrid from "./TwoRowGrid";
import { WATCH_CATEGORIES } from "../../data/fun";
import { useT } from "../../i18n";

export function EmptyState({ icon: Icon, text }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-current/15 p-10 text-center text-sm opacity-60">
      <Icon size={22} />
      {text}
    </div>
  );
}

// Movies & series, anime & animation, books & audiobooks — one tab each.
export default function WatchedList({ items }) {
  const t = useT();
  const tabs = WATCH_CATEGORIES.filter((c) => items.some((i) => i.category === c.id));
  const [tab, setTab] = useState(tabs[0]?.id);
  const shown = items.filter((i) => i.category === tab);

  if (!items.length) return <EmptyState icon={Popcorn} text={t("My watch list is on its way.", "আমার দেখার তালিকা শিগগিরই আসছে।")} />;

  return (
    <div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" role="tablist">
        {tabs.map((c) => {
          const count = items.filter((i) => i.category === c.id).length;
          return (
            <button
              key={c.id}
              role="tab"
              aria-selected={tab === c.id}
              onClick={() => setTab(c.id)}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                tab === c.id ? "border-transparent bg-[var(--color-amber)] text-[var(--color-ink)]" : "border-current/15 opacity-75 hover:bg-current/10"
              }`}
            >
              {t.tr(c, "label")} <span className="opacity-60">{t.num(count)}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        <TwoRowGrid items={shown} resetKey={tab} renderItem={(item, i) => <MediaCard item={item} index={i} />} />
      </div>

      {tab !== "books" && (
        <p className="mt-4 text-xs opacity-50">
          {t(
            "Ratings from IMDb (Dec 2026) — tap a rating to open the title on IMDb.",
            "রেটিং IMDb থেকে নেওয়া (ডিসেম্বর ২০২৬) — রেটিংয়ে ট্যাপ করলে IMDb-তে সেই টাইটেলটি খুলবে।"
          )}
        </p>
      )}
    </div>
  );
}
