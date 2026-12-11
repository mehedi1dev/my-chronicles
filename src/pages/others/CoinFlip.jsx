import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";
import { RotateCcw, Volume2, VolumeX, Sparkles, Flame } from "lucide-react";
import ToolPage from "../../components/ui/ToolPage";
import GlassCard from "../../components/ui/GlassCard";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { useT } from "../../i18n";

const EMPTY_STATS = { heads: 0, tails: 0, history: [] }; // history: newest first, "H" | "T"

// Fair 50/50 using the browser's cryptographic random source.
const flipResult = () => (crypto.getRandomValues(new Uint8Array(1))[0] & 1 ? "H" : "T");

function clink() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [2400, 3100].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      const t = ctx.currentTime + i * 0.07;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.3);
    });
  } catch {
    /* audio unavailable */
  }
}

function Face({ side }) {
  const t = useT();
  const heads = side === "H";
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center rounded-full shadow-[inset_0_-8px_18px_rgba(0,0,0,0.25),inset_0_6px_14px_rgba(255,255,255,0.45)]"
      style={{
        backfaceVisibility: "hidden",
        transform: heads ? "rotateY(0deg)" : "rotateY(180deg)",
        background: heads
          ? "radial-gradient(circle at 35% 30%, #ffe8a3, #f2a65a 55%, #b66a1f)"
          : "radial-gradient(circle at 35% 30%, #c9f3ec, #3fbfb0 55%, #1d6f66)",
      }}
    >
      <div className="absolute inset-3 rounded-full border-2 border-dashed border-white/40" />
      <span className="font-display text-6xl font-bold text-white drop-shadow sm:text-7xl">{heads ? "৳" : "✿"}</span>
      <span className="mt-1 font-mono text-xs font-bold tracking-[0.3em] text-white/90">{heads ? t("HEADS", "হেড") : t("TAILS", "টেইল")}</span>
    </div>
  );
}

export default function CoinFlip() {
  const t = useT();
  const [stats, setStats] = useLocalStorage("coin-flip-stats", EMPTY_STATS);
  const [sound, setSound] = useLocalStorage("coin-flip-sound", true);
  const [labels, setLabels] = useLocalStorage("coin-flip-labels", { H: "", T: "" });
  const [decide, setDecide] = useState(false);
  const [result, setResult] = useState(null);
  const [flipping, setFlipping] = useState(false);
  const controls = useAnimationControls();
  const angle = useRef(0);

  const flip = useCallback(async () => {
    if (flipping) return;
    setFlipping(true);
    setResult(null);
    const r = flipResult();
    // 5–7 full spins, ending on the right face (0° = heads, 180° = tails).
    const spins = 5 + Math.floor(Math.random() * 3);
    const base = Math.ceil(angle.current / 360) * 360;
    const target = base + spins * 360 + (r === "T" ? 180 : 0);
    angle.current = target;
    await controls.start({
      rotateY: target,
      y: [0, -110, 0],
      scale: [1, 1.12, 1],
      transition: { duration: 1.4, ease: [0.22, 1, 0.36, 1], y: { duration: 1.4, ease: "easeOut" }, scale: { duration: 1.4 } },
    });
    if (sound) clink();
    setResult(r);
    setStats((s) => ({
      heads: s.heads + (r === "H" ? 1 : 0),
      tails: s.tails + (r === "T" ? 1 : 0),
      history: [r, ...s.history].slice(0, 30),
    }));
    setFlipping(false);
  }, [flipping, controls, sound, setStats]);

  // Space bar flips (unless typing in an input).
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === "Space" && !/input|textarea/i.test(document.activeElement?.tagName)) {
        e.preventDefault();
        flip();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flip]);

  const total = stats.heads + stats.tails;
  const headsPct = total ? Math.round((stats.heads / total) * 100) : 50;
  let streak = 0;
  for (const h of stats.history) { if (h === stats.history[0]) streak++; else break; }
  const winner = result && decide && labels[result]?.trim();

  return (
    <ToolPage
      name={t("Coin flip", "কয়েন টস")}
      title={t("Coin flip", "কয়েন টস")}
      subtitle={t("Heads or tails? Flip a fair coin — or let it settle a decision for you.", "হেড না টেইল? নিরপেক্ষ একটা কয়েন টস করুন — অথবা সিদ্ধান্তটা কয়েনকেই নিতে দিন।")}
      seoTitle={t("Coin Flip — Heads or Tails Online", "কয়েন টস — অনলাইনে হেড না টেইল")}
      seoDescription={t("Flip a fair virtual coin online: heads or tails with a 3D animation, a decide-for-me mode, streaks and flip history.", "অনলাইনে নিরপেক্ষ ভার্চুয়াল কয়েন টস করুন: 3D অ্যানিমেশনে হেড বা টেইল, আমার হয়ে সিদ্ধান্ত নেওয়ার মোড, টানা ফলাফল আর টসের ইতিহাস।")}
      width="max-w-4xl"
    >
      <div className="grid gap-5 md:grid-cols-[1fr_280px]">
        <GlassCard className="flex min-w-0 flex-col items-center border-current/10 px-5 pb-8 pt-16 sm:px-8">
          {/* coin */}
          <div style={{ perspective: 900 }}>
            <motion.button
              onClick={flip}
              disabled={flipping}
              aria-label={t("Flip the coin", "কয়েন টস করুন")}
              animate={controls}
              className="relative h-44 w-44 cursor-pointer rounded-full sm:h-52 sm:w-52"
              style={{ transformStyle: "preserve-3d" }}
            >
              <Face side="H" />
              <Face side="T" />
            </motion.button>
          </div>
          <div className="mt-3 h-3 w-32 rounded-[50%] bg-black/15 blur-sm" aria-hidden="true" />

          {/* result */}
          <div className="mt-6 h-16 text-center" aria-live="polite">
            {result ? (
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
                <p className="font-display text-3xl font-bold" style={{ color: result === "H" ? "var(--color-amber)" : "var(--color-teal)" }}>
                  {result === "H" ? t("Heads!", "হেড!") : t("Tails!", "টেইল!")}
                </p>
                {winner && <p className="mt-1 flex items-center justify-center gap-1.5 text-sm font-semibold"><Sparkles size={14} /> {t("Go with:", "বেছে নিন:")} {winner}</p>}
              </motion.div>
            ) : (
              <p className="pt-2 text-sm opacity-60">{flipping ? t("Flipping…", "টস হচ্ছে…") : t("Tap the coin, the button, or press Space.", "কয়েন বা বাটনে ট্যাপ করুন, অথবা Space চাপুন।")}</p>
            )}
          </div>

          <button
            onClick={flip}
            disabled={flipping}
            className="mt-2 rounded-full bg-[var(--color-amber)] px-10 py-3.5 font-semibold text-[var(--color-ink)] shadow-lg transition-transform hover:scale-105 disabled:opacity-60"
          >
            {flipping ? t("Flipping…", "টস হচ্ছে…") : t("Flip coin", "টস করুন")}
          </button>

          {/* decide-for-me */}
          <div className="mt-6 w-full max-w-md">
            <label className="flex cursor-pointer items-center justify-center gap-2 text-sm">
              <input type="checkbox" checked={decide} onChange={(e) => setDecide(e.target.checked)} className="h-4 w-4 accent-[var(--color-amber)]" />
              {t("Decide for me", "আমার হয়ে সিদ্ধান্ত নাও")}
            </label>
            {decide && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {[["H", t("Heads means…", "হেড মানে…"), t("Tea", "চা")], ["T", t("Tails means…", "টেইল মানে…"), t("Coffee", "কফি")]].map(([k, label, ph]) => (
                  <label key={k} className="text-xs">
                    <span className="opacity-60">{label}</span>
                    <input
                      value={labels[k]}
                      onChange={(e) => setLabels({ ...labels, [k]: e.target.value })}
                      placeholder={ph}
                      className="mt-1 w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--color-amber)]"
                    />
                  </label>
                ))}
              </div>
            )}
          </div>
        </GlassCard>

        {/* stats */}
        <div className="min-w-0 space-y-4">
          <GlassCard className="border-current/10 p-5">
            <div className="flex justify-between text-sm">
              <span><b className="font-display text-2xl">{t.num(stats.heads)}</b> <span className="opacity-60">{t("heads", "হেড")}</span></span>
              <span className="text-right"><b className="font-display text-2xl">{t.num(stats.tails)}</b> <span className="opacity-60">{t("tails", "টেইল")}</span></span>
            </div>
            <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-current/10">
              <div className="h-full transition-all" style={{ width: `${headsPct}%`, background: "var(--color-amber)" }} />
              <div className="h-full flex-1" style={{ background: "var(--color-teal)" }} />
            </div>
            <p className="mt-2 text-center font-mono text-[11px] opacity-55">{total
                ? t(`${headsPct}% / ${100 - headsPct}% of ${total} flips`, `${t.num(total)} বার টসে ${t.num(headsPct)}% / ${t.num(100 - headsPct)}%`)
                : t("No flips yet", "এখনো কোনো টস হয়নি")}</p>
            {streak > 1 && (
              <p className="mt-3 flex items-center justify-center gap-1.5 text-sm font-semibold">
                <Flame size={14} style={{ color: "var(--tx-coral)" }} />{" "}
                {t(`${streak} ${stats.history[0] === "H" ? "heads" : "tails"} in a row`, `টানা ${t.num(streak)} বার ${stats.history[0] === "H" ? "হেড" : "টেইল"}`)}
              </p>
            )}
          </GlassCard>

          <GlassCard className="border-current/10 p-5">
            <p className="mb-3 text-sm font-medium">
              {t(`Last ${Math.min(stats.history.length, 30) || ""} flips`, `শেষ ${stats.history.length ? t.num(Math.min(stats.history.length, 30)) + "টি " : ""}টস`)}
            </p>
            {stats.history.length ? (
              <div className="flex flex-wrap gap-1.5">
                {stats.history.map((h, i) => (
                  <span
                    key={i}
                    className="flex h-6 w-6 items-center justify-center rounded-full font-mono text-[10px] font-bold text-white"
                    style={{ background: h === "H" ? "var(--color-amber)" : "var(--color-teal)", opacity: 1 - i * 0.02 }}
                  >
                    {h === "H" ? t("H", "হে") : t("T", "টে")}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs opacity-55">{t("Your flips will appear here.", "আপনার টসগুলো এখানে দেখা যাবে।")}</p>
            )}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button onClick={() => { setStats(EMPTY_STATS); setResult(null); }} className="flex items-center justify-center gap-1.5 rounded-full border border-current/15 py-2 text-xs hover:bg-current/10">
                <RotateCcw size={12} /> {t("Reset", "রিসেট")}
              </button>
              <button onClick={() => setSound(!sound)} className="flex items-center justify-center gap-1.5 rounded-full border border-current/15 py-2 text-xs hover:bg-current/10">
                {sound ? <><Volume2 size={12} /> {t("Sound", "সাউন্ড")}</> : <><VolumeX size={12} /> {t("Muted", "মিউট")}</>}
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    </ToolPage>
  );
}
