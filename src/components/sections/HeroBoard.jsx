// Home hero, right side: a pin board (no board background). Four pinned cards —
// business card, boarding pass, "Now" sticky note, live Dhaka-time status — joined by
// one red string, with a mini orbit (coffee, </>, game around a small sun) in the middle.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Sun } from "lucide-react";
import { VisitingCard, PassCard, BADGES, Ring } from "./HeroParts";
import { useT } from "../../i18n";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// When the string starts drawing (after every card has landed), and how long each stretch takes.
const STRING_START = 1.6;
const STRING_STEP = 0.45;

// Silver staple across the card's top edge; it "stamps" in once the card has landed.
// `data-pin` marks it so the red string can find it.
const Staple = ({ order, tilt = 0, delay }) => (
  <motion.span
    data-pin={order}
    initial={{ opacity: 0, scale: 1.8 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay, duration: 0.25, ease: "easeOut" }}
    className="absolute -top-[3px] left-1/2 z-10 -ml-[11px] block h-[6px] w-[22px] rounded-[2px]"
    style={{
      rotate: tilt,
      background: "linear-gradient(180deg, #ffffff 0%, #dfe3e8 30%, #a3aab3 65%, #cfd4da 100%)",
      boxShadow: "0 1px 2px rgba(0,0,0,.35), inset 0 0 0 0.5px rgba(0,0,0,.18)",
    }}
  >
    {/* the two bent legs, seen from above */}
    <span className="absolute inset-y-px left-px w-[2px] rounded-full bg-black/25" />
    <span className="absolute inset-y-px right-px w-[2px] rounded-full bg-black/25" />
  </motion.span>
);

// ---------- live Dhaka-time status ----------
// What I'm probably doing at this hour in Dhaka (Bangladesh week: Sun–Thu, Friday Jummah).
function statusFor(hour, weekday) {
  const friday = weekday === 5;
  const weekend = weekday === 5 || weekday === 6;
  if (hour < 6) return { emoji: "🌙", en: "Asleep — I'll reply in the morning", bn: "ঘুমাচ্ছি — সকালে উত্তর দেব", online: false };
  if (hour < 8) return { emoji: "🌅", en: "Fajr, then the first coffee", bn: "ফজর, তারপর দিনের প্রথম কফি", online: false };
  if (friday && hour >= 12 && hour < 15) return { emoji: "🕌", en: "Jummah break", bn: "জুমার বিরতি", online: false };
  if (hour < 9) return { emoji: "☕", en: "Coffee first, code next", bn: "আগে কফি, তারপর কোড", online: true };
  if (!weekend && hour < 13) return { emoji: "💻", en: "Deep in code", bn: "কোডে ডুবে আছি", online: true };
  if (!weekend && hour < 14) return { emoji: "🍛", en: "Lunch break", bn: "দুপুরের খাবারের বিরতি", online: false };
  if (!weekend && hour < 18) return { emoji: "🚀", en: "Building & delivering", bn: "বানাচ্ছি, ডেলিভার করছি", online: true };
  if (weekend && hour < 18) return { emoji: "✈️", en: "Weekend — maybe out exploring", bn: "ছুটির দিন — হয়তো ঘুরতে বেরিয়েছি", online: false };
  if (hour < 20) return { emoji: "🌇", en: "Off the clock, tea in hand", bn: "অফিস শেষ, হাতে চা", online: false };
  if (hour < 23) return { emoji: "📚", en: "Side projects & learning", bn: "সাইড প্রজেক্ট আর শেখা", online: true };
  return { emoji: "🌙", en: "Winding down for the night", bn: "রাতের বিশ্রামের প্রস্তুতি", online: false };
}

function dhakaParts(date) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Dhaka", hour: "numeric", hour12: false, weekday: "short" }).formatToParts(date);
  const hour = +parts.find((p) => p.type === "hour").value % 24;
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.find((p) => p.type === "weekday").value);
  return { hour, weekday };
}

function DhakaStatus() {
  const t = useT();
  const [now, setNow] = useState(null); // null until mounted: pre-rendered HTML has no time in it
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);

  const fmt = (opts) => new Intl.DateTimeFormat(t.lang === "bn" ? "bn-BD" : "en-US", { timeZone: "Asia/Dhaka", ...opts }).format(now);
  const s = now ? statusFor(dhakaParts(now).hour, dhakaParts(now).weekday) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, rotate: -3 }}
      animate={{ opacity: 1, y: 0, rotate: -3 }}
      whileHover={{ rotate: 0, scale: 1.03 }}
      transition={{ duration: 0.8, delay: 0.5 }}
      className="glass relative w-52 shrink-0 rounded-2xl p-4 shadow-2xl"
    >
      <Staple order={4} tilt={4} delay={1.45} />
      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-widest opacity-50">{t("Right now in Dhaka", "এই মুহূর্তে ঢাকায়")}</p>
        {s && (
          <span className="relative flex h-2.5 w-2.5" title={s.online ? t("Probably online", "সম্ভবত অনলাইনে") : t("Probably away", "সম্ভবত দূরে")}>
            {s.online && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-60" />}
            <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${s.online ? "bg-green-500" : "bg-current/30"}`} />
          </span>
        )}
      </div>
      <p className="mt-1.5 font-display text-3xl font-bold tabular-nums" suppressHydrationWarning>
        {now ? fmt({ hour: "numeric", minute: "2-digit" }) : "--:--"}
      </p>
      <p className="text-[11px] opacity-55" suppressHydrationWarning>{now ? fmt({ weekday: "long", day: "numeric", month: "short" }) : " "}</p>
      <div className="mt-2.5 flex items-start gap-2 border-t border-dashed border-current/20 pt-2.5 text-[12px] leading-snug">
        <span className="text-base leading-none">{s ? s.emoji : "⏳"}</span>
        <span className="opacity-80">{s ? t(s.en, s.bn) : t("Checking the clock…", "ঘড়ি দেখছি…")}</span>
      </div>
    </motion.div>
  );
}

// ---------- sticky note: today's loop — done steps struck through, coffee in progress ----------
const STEPS = [
  { en: "Wake up", bn: "ঘুম থেকে ওঠা", done: true },
  { en: "Coding", bn: "কোডিং", done: true },
  { en: "Coffee", bn: "কফি", current: true, tag: ["← brewing", "← চলছে"] },
  { en: "Game / Travel", bn: "গেম / ভ্রমণ", tag: ["up next", "এরপর"] },
];

// Zigzag points between x = from% and to% (a ripped paper edge), alternating between two y values.
const zigzag = (from, to, yA, yB, n = 9) =>
  Array.from({ length: n + 1 }, (_, i) => `${from + ((to - from) * i) / n}% ${i % 2 ? yB : yA}`).join(", ");
// Note body: straight bottom, only the right third ripped.
const TORN_BODY = `polygon(0 0, 100% 0, ${zigzag(100, 72, "calc(100% - 3px)", "100%", 6)}, 0 100%)`;
// Tear-off strip: perforated top on the left, ripped on the right (the matching edge).
const TORN_STRIP = `polygon(0 0, ${zigzag(72, 100, "0", "3px", 6)}, 100% 100%, 0 100%)`;

function StepRow({ s, t }) {
  return (
    <li className="flex items-center gap-1.5">
      <span className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm border border-[#3a2f12]/50 text-[9px] ${s.done ? "bg-[#3a2f12]/80 text-[#fde68a]" : ""}`}>{s.done ? "✓" : ""}</span>
      <span className={s.done ? "line-through decoration-[#c0392b] decoration-2 opacity-55" : s.current ? "font-semibold" : "opacity-80"}>{t(s.en, s.bn)}</span>
      {s.tag && <span className={`ml-auto font-mono text-[10px] ${s.current ? "animate-pulse text-[#c0392b]" : "opacity-50"}`}>{t(s.tag[0], s.tag[1])}</span>}
    </li>
  );
}

function NowSticky() {
  const t = useT();
  const main = STEPS.slice(0, -1);
  const last = STEPS[STEPS.length - 1];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, rotate: 2 }}
      animate={{ opacity: 1, y: 0, rotate: 2 }}
      whileHover={{ rotate: 0, scale: 1.03 }}
      transition={{ duration: 0.8, delay: 0.65 }}
      className="relative w-52 shrink-0 text-[#3a2f12]"
      style={{ filter: "drop-shadow(0 10px 14px rgba(0,0,0,.14))" }}
    >
      <Staple order={3} tilt={-5} delay={1.3} />
      <div className="p-4 pb-3 pt-5" style={{ background: "linear-gradient(180deg, #fff3a6, #feeb96)", borderRadius: "2px 2px 0 0", clipPath: TORN_BODY }}>
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest opacity-60">{t("Today's loop", "আজকের রুটিন")}</p>
        <ol className="mt-2.5 space-y-1.5 text-[12.5px]">
          {main.map((s) => <StepRow key={s.en} s={s} t={t} />)}
        </ol>
      </div>
      {/* The last step sits on a tear-off strip: dashed perforation, ripped on the right third
          and hanging loose — like that plan is being given up on. */}
      <div style={{ transformOrigin: "0 0", transform: "rotate(2.5deg)" }}>
        <ol
          className="border-t-2 border-dashed border-[#3a2f12]/30 px-4 pb-3 pt-2 text-[12.5px]"
          style={{ background: "linear-gradient(180deg, #feeb96, #fde68a)", clipPath: TORN_STRIP }}
        >
          <StepRow s={last} t={t} />
        </ol>
      </div>
    </motion.div>
  );
}

// ---------- mini orbit: coffee, </> and game circling close around a small sun ----------
function MiniOrbit() {
  const items = ["mug", "code", "game"].map((id) => BADGES.find((b) => b.id === id));
  return (
    <div className="orbit-host relative h-[160px] w-[160px]">
      <span className="pointer-events-none absolute left-1/2 top-1/2 h-[112px] w-[112px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-current/15" />
      <span
        className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
        style={{ background: "radial-gradient(circle, #ffd36b 0 45%, #f2a65a 70%)", boxShadow: "0 0 26px 5px color-mix(in srgb, var(--color-amber) 55%, transparent)" }}
      >
        <Sun size={18} className="animate-[spin_12s_linear_infinite] text-white" />
      </span>
      <Ring radius={56} dir="cw" duration={18} items={items} z={10} />
    </div>
  );
}

// ---------- red string: staple 1 → 2 → 3 → 4 → back to 1, drawn one stretch at a time ----------
// Also finds the middle of the gap between the four cards, where the mini orbit sits.
function useBoardLayout(ref) {
  const [segs, setSegs] = useState([]);
  const [center, setCenter] = useState(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const pts = [...el.querySelectorAll("[data-pin]")]
        .sort((a, b) => a.dataset.pin - b.dataset.pin)
        .map((p) => {
          const r = p.getBoundingClientRect();
          return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
        });
      if (pts.length < 2 || !window.matchMedia("(min-width: 1024px)").matches) {
        setCenter(null); // only on the lg (absolute) layout
        return setSegs([]);
      }
      const card = (k) => el.querySelector(`[data-card="${k}"]`).getBoundingClientRect();
      const [tl, tr, br, bl] = ["tl", "tr", "br", "bl"].map(card);
      setCenter({
        left: (Math.max(tl.right, bl.right) + Math.min(tr.left, br.left)) / 2 - box.left,
        top: (Math.max(tl.bottom, tr.bottom) + Math.min(bl.top, br.top)) / 2 - box.top - 32, // nudged up a touch: looks centred to the eye
      });
      // Each stretch sags a little, like real string.
      setSegs(
        pts.map(([x0, y0], i) => {
          const [x1, y1] = pts[(i + 1) % pts.length];
          return `M${x0},${y0} Q${(x0 + x1) / 2},${(y0 + y1) / 2 + 24} ${x1},${y1}`;
        }),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { segs, center };
}

export default function HeroBoard() {
  const ref = useRef(null);
  const { segs, center } = useBoardLayout(ref);
  // The string waits until every card has landed and been stapled.
  const [drawing, setDrawing] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setDrawing(true), STRING_START * 1000);
    return () => clearTimeout(id);
  }, []);

  return (
    <div ref={ref} className="relative mx-auto flex w-full max-w-xl items-center justify-center pt-10 lg:block lg:h-[500px] lg:pt-0">
      {drawing && segs.length > 0 && (
        <svg className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible" aria-hidden="true">
          {segs.map((d, i) => (
            <motion.path
              key={i}
              d={d}
              stroke="#c0392b"
              strokeWidth="1.5"
              fill="none"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.75 }}
              transition={{ delay: i * STRING_STEP, duration: STRING_STEP, ease: "easeInOut" }}
            />
          ))}
        </svg>
      )}
      <div data-card="tl" className="relative z-[1] shrink-0 -rotate-2 lg:absolute lg:-rotate-6 lg:left-0 lg:top-8">
        <Staple order={1} tilt={-3} delay={1.1} />
        <VisitingCard />
      </div>
      <div data-card="tr" className="relative z-[1] hidden rotate-3 lg:absolute lg:block lg:right-0 lg:top-4">
        <Staple order={2} tilt={6} delay={1.2} />
        <PassCard />
      </div>
      {/* Phones: a smaller orbit in the same row as the business card. lg+: centred between the four cards. */}
      <div
        className="relative z-[1] -ml-3 h-[120px] w-[120px] shrink-0 max-[360px]:h-[96px] max-[360px]:w-[96px] lg:absolute lg:left-[44%] lg:top-[46%] lg:ml-0 lg:h-auto lg:w-auto lg:-translate-x-1/2 lg:-translate-y-1/2"
        style={center || undefined}
      >
        <div className="origin-top-left scale-75 max-[360px]:scale-[0.6] lg:origin-center lg:scale-[0.85] xl:scale-100">
          <MiniOrbit />
        </div>
      </div>
      <div data-card="br" className="relative z-[1] hidden lg:absolute lg:block lg:right-2 lg:top-[290px]">
        <NowSticky />
      </div>
      <div data-card="bl" className="relative z-[1] hidden lg:absolute lg:block lg:left-2 lg:top-[290px]">
        <DhakaStatus />
      </div>
    </div>
  );
}
