import { Suspense } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Loader2, Lightbulb, Gamepad2 } from "lucide-react";
import SEO from "../../components/ui/SEO";
import Doodles from "../../components/ui/Doodles";
import GlassCard from "../../components/ui/GlassCard";
import TouchControls from "../../components/games/TouchControls";
import { games, findGame, GAME_CATEGORIES_BN } from "../../data/games";
import { useT } from "../../i18n";

function BackToGames() {
  const t = useT();
  return (
    <Link
      to="/extras/games"
      className="group inline-flex items-center gap-1.5 rounded-full border border-current/15 bg-current/5 px-3 py-1 text-xs transition-colors hover:border-current/30 hover:bg-current/10"
    >
      <ArrowLeft size={13} className="transition-transform group-hover:-translate-x-0.5" /> {t("All games", "সব গেম")}
    </Link>
  );
}

export default function GamePlay() {
  const t = useT();
  const { gameId } = useParams();
  const game = findGame(gameId);

  if (!game) {
    return (
      <section className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-5 pt-24 text-center">
        <SEO title={t("Game not found", "গেমটি পাওয়া যায়নি")} noindex />
        <Gamepad2 size={40} className="opacity-40" />
        <p className="text-lg opacity-70">{t("That game doesn't exist (yet).", "এই গেমটি (এখনো) নেই।")}</p>
        <BackToGames />
      </section>
    );
  }

  const i = games.indexOf(game);
  const prev = games[(i - 1 + games.length) % games.length];
  const next = games[(i + 1) % games.length];

  return (
    <>
      <SEO
        title={t(`Play ${game.title}`, `${t.tr(game, "title")} খেলুন — ফ্রি অনলাইন গেম`)}
        description={t(`Play ${game.title} free in your browser — ${game.desc} No install, works on mobile.`, `ব্রাউজারেই ফ্রি খেলুন ${t.tr(game, "title")} — ${t.tr(game, "desc")} কোনো ইনস্টল লাগবে না, মোবাইলেও চলে।`)}
      />
      <section className="relative overflow-hidden px-5 pb-24 pt-28 md:px-8">
        <Doodles theme="gaming" />
        <div className="relative mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center gap-3">
            <BackToGames />
            <p className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: "var(--tx-amber)" }}>
              {t("Extras", "এক্সট্রা")} · {t("Games", "গেমস")} · {t(game.category, GAME_CATEGORIES_BN[game.category])}
            </p>
          </div>
          <h1 className="mt-3 flex items-center gap-3 font-display text-4xl font-bold sm:text-5xl">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: `color-mix(in srgb, ${game.color} 22%, transparent)` }}>
              <game.icon size={26} style={{ color: game.color }} />
            </span>
            {t.tr(game, "title")}
          </h1>

          <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_300px]">
            <div className="min-w-0">
              <GlassCard className="border-current/10 p-3 sm:p-8">
                <Suspense
                  fallback={
                    <div className="flex h-80 items-center justify-center gap-2 text-sm opacity-60">
                      <Loader2 size={16} className="animate-spin" /> {t(`Loading ${game.title}…`, `${t.tr(game, "title")} লোড হচ্ছে…`)}
                    </div>
                  }
                >
                  {/* key: fresh game state when switching between games */}
                  <div key={game.id} className="flex justify-center">
                    <div className={game.wide ? "w-full" : "w-full max-w-xl [&_canvas]:h-auto [&_canvas]:max-w-full"}>
                      <game.Component />
                    </div>
                  </div>
                </Suspense>
              </GlassCard>

              {game.controls && (
                <div className="mt-4 hidden pointer-coarse:block">
                  <TouchControls type={game.controls} />
                </div>
              )}
            </div>

            <div className="min-w-0 space-y-4">
              <GlassCard className="border-current/10 p-5">
                <p className="flex items-center gap-2 font-display font-semibold">
                  <Lightbulb size={16} style={{ color: "var(--tx-amber)" }} /> {t("How to play", "যেভাবে খেলবেন")}
                </p>
                <ol className="mt-3 space-y-2 text-sm">
                  {t.tr(game, "howTo").map((step, n) => (
                    <li key={step} className="flex gap-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white" style={{ background: game.color }}>
                        {t.num(n + 1)}
                      </span>
                      <span className="opacity-80">{step}</span>
                    </li>
                  ))}
                </ol>
                {game.controls && (
                  <p className="mt-3 text-xs opacity-55">{t("On a phone or tablet, use the on-screen arrows under the game.", "ফোন বা ট্যাবলেটে গেমের নিচের অন-স্ক্রিন অ্যারো বাটনগুলো ব্যবহার করুন।")}</p>
                )}
              </GlassCard>

              <div className="grid grid-cols-2 gap-3">
                {[[prev, ChevronLeft, "Previous"], [next, ChevronRight, "Next"]].map(([g, Icon, label]) => (
                  <Link key={label} to={`/extras/games/${g.id}`} className="glass group rounded-2xl border-current/10 p-4 transition-transform hover:-translate-y-1">
                    <p className="flex items-center gap-1 text-[11px] uppercase tracking-wide opacity-55">
                      {label === "Previous" && <Icon size={12} />} {label === "Previous" ? t("Previous", "আগের") : t("Next", "পরের")} {label === "Next" && <Icon size={12} />}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 truncate text-sm font-semibold">
                      <g.icon size={14} style={{ color: g.color }} /> {t.tr(g, "title")}
                    </p>
                  </Link>
                ))}
              </div>

              <p className="text-center text-xs opacity-45">{t("Runs entirely in your browser — free, no sign-up.", "পুরোটাই আপনার ব্রাউজারে চলে — ফ্রি, সাইন-আপ ছাড়াই।")}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
