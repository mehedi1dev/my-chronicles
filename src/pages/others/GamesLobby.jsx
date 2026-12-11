import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Play, Keyboard, Hand } from "lucide-react";
import ToolPage from "../../components/ui/ToolPage";
import { games, GAME_CATEGORIES, GAME_CATEGORIES_BN } from "../../data/games";
import { useT } from "../../i18n";

export default function GamesLobby() {
  const t = useT();
  const [category, setCategory] = useState("All");
  const list = category === "All" ? games : games.filter((g) => g.category === category);

  return (
    <ToolPage
      name={t("Games", "গেমস")}
      title={t("Games", "গেমস")}
      subtitle={t("Quick browser games for a coffee break — no install, no sign-up. Pick one and play.", "চা-কফির বিরতিতে ঝটপট ব্রাউজার গেম — ইনস্টল বা সাইন-আপ লাগবে না। একটা বেছে নিয়ে খেলা শুরু করুন।")}
      seoTitle={t("Free Browser Games — Snake, DX-Ball, Pac-Chase & More", "ফ্রি অনলাইন গেম — Snake, DX-Ball, Pac-Chase ও আরও অনেক")}
      seoDescription={t("Play free browser mini-games: Snake, DX-Ball, Pac-Chase, Memory Match, Tic-Tac-Toe and Rock Paper Scissors. Works on mobile too.", "ব্রাউজারেই খেলুন ফ্রি মিনি গেম: Snake, DX-Ball, Pac-Chase, Memory Match, Tic-Tac-Toe ও Rock Paper Scissors। মোবাইলেও চমৎকার চলে, কোনো ইনস্টল লাগবে না।")}
      width="max-w-6xl"
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {GAME_CATEGORIES.map((c) => {
          const count = c === "All" ? games.length : games.filter((g) => g.category === c).length;
          return (
            <button
              key={c}
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                category === c ? "border-transparent bg-[var(--color-amber)] text-[var(--color-ink)]" : "border-current/15 opacity-75 hover:bg-current/10"
              }`}
            >
              {t(c, GAME_CATEGORIES_BN[c])} <span className="opacity-60">{t.num(count)}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((g, i) => (
          <motion.div
            key={g.id}
            layout
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            whileHover={{ y: -6 }}
          >
            <Link to={`/extras/games/${g.id}`} className="glass group relative block h-full overflow-hidden rounded-3xl border-current/10">
              {/* artwork band */}
              <div
                className="relative flex h-36 items-center justify-center overflow-hidden"
                style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${g.color} 35%, transparent), color-mix(in srgb, ${g.color} 8%, transparent))` }}
              >
                <g.icon size={64} strokeWidth={1.5} className="transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" style={{ color: g.color }} />
                <span className="absolute left-3 top-3 rounded-full bg-black/25 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white">
                  {t(g.category, GAME_CATEGORIES_BN[g.category])}
                </span>
                <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/25 px-2 py-0.5 text-[10px] text-white">
                  {g.controls ? <><Keyboard size={10} /> {t("Keys / touch", "কি-বোর্ড / টাচ")}</> : <><Hand size={10} /> {t("Tap", "ট্যাপ")}</>}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 p-5">
                <div className="min-w-0">
                  <p className="font-display text-lg font-semibold">{t.tr(g, "title")}</p>
                  <p className="text-sm opacity-65">{t.tr(g, "desc")}</p>
                </div>
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-lg transition-transform group-hover:scale-110"
                  style={{ background: g.color }}
                >
                  <Play size={18} fill="currentColor" />
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </ToolPage>
  );
}
