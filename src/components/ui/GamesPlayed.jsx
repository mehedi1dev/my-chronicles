import { Gamepad2 } from "lucide-react";
import MediaCard from "./MediaCard";
import TwoRowGrid from "./TwoRowGrid";
import { EmptyState } from "./WatchedList";
import { useT } from "../../i18n";

// Games I've played — series (Assassin's Creed, Far Cry) list each game inside one card.
export default function GamesPlayed({ items }) {
  const t = useT();
  if (!items.length) return <EmptyState icon={Gamepad2} text={t("The games I've played — list coming soon.", "যে গেমগুলো খেলেছি — তালিকা শিগগিরই আসছে।")} />;
  return (
    <div>
      <TwoRowGrid
        items={items}
        renderItem={(item, i) => (
          <MediaCard
            item={{
              ...item,
              type: item.series ? `${item.series.length} games` : "Game",
              typeBn: item.series ? `${t.num(item.series.length)}টি গেম` : "গেম",
            }}
            index={i}
          />
        )}
      />
      <p className="mt-4 text-xs opacity-50">
        {t(
          "Ratings from IMDb (Dec 2026) — tap a rating to open the game on IMDb.",
          "রেটিং IMDb থেকে নেওয়া (ডিসেম্বর ২০২৬) — রেটিংয়ে ট্যাপ করলে IMDb-তে গেমটি খুলবে।"
        )}
      </p>
    </div>
  );
}
