import { useRef, useState } from "react";
import { RotateCw, Shuffle, Trash2, PartyPopper, X } from "lucide-react";
import ToolPage from "../../components/ui/ToolPage";
import GlassCard from "../../components/ui/GlassCard";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { useT } from "../../i18n";

const COLORS = ["#f2a65a", "#3fbfb0", "#e8735f", "#8b7fd6", "#22a06b", "#e0a100", "#3b82f6", "#ec4899"];
const PRESETS = [
  { id: "names", label: "Who pays for tea?", labelBn: "চায়ের বিল কে দেবে?", en: ["Syed", "Mohammad", "Mehedi"], bn: ["সৈয়দ", "মোহাম্মদ", "মেহেদী"] },
  { id: "lunch", label: "What's for lunch?", labelBn: "দুপুরে কী খাবেন?", en: ["Kacchi biryani", "Khichuri", "Fuchka", "Bhuna khichuri", "Burger", "Rice & fish curry", "Chicken tehari", "Pasta"], bn: ["কাচ্চি বিরিয়ানি", "খিচুড়ি", "ফুচকা", "ভুনা খিচুড়ি", "বার্গার", "ভাত-মাছ", "মুরগির তেহারি", "পাস্তা"] },
  { id: "yesno", label: "Yes or no", labelBn: "হ্যাঁ নাকি না", en: ["Yes", "No", "Yes", "No", "Ask again", "Definitely"], bn: ["হ্যাঁ", "না", "হ্যাঁ", "না", "আবার জিজ্ঞেস করুন", "অবশ্যই"] },
];

// Unbiased random integer in [0, n) from the crypto API.
function randomInt(n) {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / n) * n;
  do crypto.getRandomValues(buf); while (buf[0] >= limit);
  return buf[0] % n;
}

const polar = (r, a) => [150 + r * Math.cos(a), 150 + r * Math.sin(a)];

export default function SpinWheel() {
  const t = useT();
  const [items, setItems] = useLocalStorage("spin-wheel-items", null);
  const list = (items ?? PRESETS[0][t.lang]).filter((s) => s.trim());
  const [text, setText] = useState(null); // textarea draft; null = mirror the list
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  const [removeWinner, setRemoveWinner] = useLocalStorage("spin-wheel-remove", false);
  const timer = useRef(null);

  const n = list.length;
  const slice = (2 * Math.PI) / Math.max(n, 1);

  const spin = () => {
    if (spinning || n < 2) return;
    const pick = randomInt(n);
    // The pointer is at the top (-90°). Land the middle of slice `pick` under it, with a little jitter.
    const jitter = (Math.random() - 0.5) * slice * 0.7;
    const target = 360 - ((pick + 0.5) * slice + jitter) * (180 / Math.PI);
    const base = rotation - (rotation % 360);
    const next = base + 360 * (5 + randomInt(3)) + target;
    setWinner(null);
    setSpinning(true);
    setRotation(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setSpinning(false);
      setWinner(list[pick]);
      navigator.vibrate?.(80);
    }, 4200);
  };

  const commitText = (value) => {
    setText(value);
    setItems(value.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 40));
  };
  const closeWinner = () => {
    if (removeWinner && winner != null) {
      const i = list.indexOf(winner);
      const next = list.filter((_, j) => j !== i);
      setItems(next);
      setText(null);
    }
    setWinner(null);
  };

  return (
    <ToolPage
      name={t("Spin the Wheel", "চাকা ঘোরান")}
      title={t("Spin the wheel", "চাকা ঘোরান")}
      subtitle={t(
        "Can't decide? Put the options on the wheel, give it a spin and let chance choose — fair, random and a bit dramatic.",
        "সিদ্ধান্ত নিতে পারছেন না? অপশনগুলো চাকায় বসান, ঘুরিয়ে দিন — ন্যায্য, এলোমেলো আর একটু নাটকীয়ভাবে চাকাই বেছে নেবে।"
      )}
      seoTitle={t("Spin the Wheel — Random Name Picker & Decision Wheel", "চাকা ঘোরান — র‍্যান্ডম নাম বাছাই ও সিদ্ধান্তের চাকা")}
      seoDescription={t(
        "Free spinning wheel to pick a random name or option: who pays, what to eat, team order. Add your own entries, remove winners, works on mobile.",
        "র‍্যান্ডম নাম বা অপশন বেছে নিতে ফ্রি ঘূর্ণি চাকা: কে বিল দেবে, কী খাবেন, দলের ক্রম। নিজের তালিকা দিন, বিজয়ী সরিয়ে দিন, মোবাইলেও চলে।"
      )}
      width="max-w-5xl"
    >
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col items-center">
          <div className="relative w-full max-w-[420px]">
            {/* pointer */}
            <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1" aria-hidden="true">
              <div className="h-0 w-0 border-x-[14px] border-t-[24px] border-x-transparent border-t-[var(--color-ink)] drop-shadow dark:border-t-[var(--color-paper)]" />
            </div>
            <svg viewBox="0 0 300 300" className="w-full drop-shadow-xl" role="img" aria-label={t(`Wheel with ${n} options`, `${t.num(n)}টি অপশনের চাকা`)}>
              <g style={{ transform: `rotate(${rotation}deg)`, transformOrigin: "150px 150px", transition: spinning ? "transform 4.2s cubic-bezier(0.17, 0.67, 0.12, 0.99)" : "none" }}>
                {n === 1 ? (
                  <circle cx="150" cy="150" r="145" fill={COLORS[0]} />
                ) : (
                  list.map((label, i) => {
                    const a0 = i * slice - Math.PI / 2;
                    const a1 = a0 + slice;
                    const [x0, y0] = polar(145, a0);
                    const [x1, y1] = polar(145, a1);
                    const mid = (a0 + a1) / 2;
                    const [tx, ty] = polar(88, mid);
                    const short = label.length > 16 ? `${label.slice(0, 15)}…` : label;
                    return (
                      <g key={`${label}-${i}`}>
                        <path d={`M150 150 L${x0} ${y0} A145 145 0 ${slice > Math.PI ? 1 : 0} 1 ${x1} ${y1} Z`} fill={COLORS[i % COLORS.length]} stroke="#fff" strokeWidth="1.5" />
                        <text x={tx} y={ty} fill="#0b0f19" fontSize={n > 12 ? 8 : n > 8 ? 10 : 12} fontWeight="600" textAnchor="middle" dominantBaseline="middle" transform={`rotate(${(mid * 180) / Math.PI} ${tx} ${ty})`}>
                          {short}
                        </text>
                      </g>
                    );
                  })
                )}
              </g>
              <circle cx="150" cy="150" r="22" fill="var(--color-paper)" stroke="#0b0f19" strokeOpacity="0.15" strokeWidth="2" />
            </svg>
            <button
              onClick={spin}
              disabled={spinning || n < 2}
              className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-display text-xs font-bold text-[var(--color-ink)] shadow-lg transition-transform hover:scale-105 disabled:opacity-60"
              style={{ background: "var(--color-amber)" }}
              aria-label={t("Spin", "ঘোরান")}
            >
              {t("SPIN", "ঘোরান")}
            </button>
          </div>
          <button
            onClick={spin}
            disabled={spinning || n < 2}
            className="mt-6 flex items-center gap-2 rounded-full px-8 py-3 font-semibold text-white shadow-lg transition-transform hover:scale-105 disabled:opacity-50"
            style={{ background: "var(--tx-teal)" }}
          >
            <RotateCw size={18} className={spinning ? "animate-spin" : ""} /> {spinning ? t("Spinning…", "ঘুরছে…") : t("Spin the wheel", "চাকা ঘোরান")}
          </button>
          {n < 2 && <p className="mt-3 text-sm opacity-70">{t("Add at least two options.", "অন্তত দুটি অপশন দিন।")}</p>}
        </div>

        <GlassCard className="border-current/10 p-5">
          <label htmlFor="wheel-items" className="text-sm font-medium">{t(`Options (${n}) — one per line`, `অপশন (${t.num(n)}) — প্রতি লাইনে একটি`)}</label>
          <textarea
            id="wheel-items"
            rows={9}
            value={text ?? list.join("\n")}
            onChange={(e) => commitText(e.target.value)}
            className="mt-2 w-full resize-y rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--color-amber)]"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => { const s = [...list]; for (let i = s.length - 1; i > 0; i--) { const j = randomInt(i + 1); [s[i], s[j]] = [s[j], s[i]]; } setItems(s); setText(null); }} className="flex items-center gap-1.5 rounded-full border border-current/15 px-3 py-1.5 text-xs hover:bg-current/10">
              <Shuffle size={13} /> {t("Shuffle", "এলোমেলো")}
            </button>
            <button onClick={() => { setItems([]); setText(""); }} className="flex items-center gap-1.5 rounded-full border border-current/15 px-3 py-1.5 text-xs hover:bg-current/10">
              <Trash2 size={13} /> {t("Clear", "মুছুন")}
            </button>
          </div>
          <p className="mt-4 text-xs font-medium opacity-75">{t("Quick lists", "তৈরি তালিকা")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p.id} onClick={() => { setItems(p[t.lang]); setText(null); }} className="rounded-full border border-current/15 px-3 py-1.5 text-xs hover:bg-current/10">
                {t.tr(p, "label")}
              </button>
            ))}
          </div>
          <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={removeWinner} onChange={(e) => setRemoveWinner(e.target.checked)} className="accent-[var(--color-amber)]" />
            {t("Remove the winner after each spin", "প্রতিবার বিজয়ীকে তালিকা থেকে সরান")}
          </label>
        </GlassCard>
      </div>

      {winner != null && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/50 p-5 backdrop-blur-sm" onClick={closeWinner} role="dialog" aria-modal="true" aria-label={t("Result", "ফলাফল")}>
          <GlassCard className="relative w-full max-w-sm border-current/10 bg-[var(--color-paper)] p-8 text-center dark:bg-[var(--color-ink)]" onClick={(e) => e.stopPropagation()}>
            <button onClick={closeWinner} aria-label={t("Close", "বন্ধ করুন")} className="absolute right-3 top-3 rounded-full p-2 hover:bg-current/10"><X size={16} /></button>
            <PartyPopper size={34} className="mx-auto" style={{ color: "var(--tx-amber)" }} />
            <p className="mt-3 text-sm opacity-70">{t("The wheel chose", "চাকা বেছে নিয়েছে")}</p>
            <p className="mt-1 break-words font-display text-3xl font-bold">{winner}</p>
            <button onClick={closeWinner} className="mt-6 rounded-full px-6 py-2.5 text-sm font-semibold text-[var(--color-ink)]" style={{ background: "var(--color-amber)" }}>
              {removeWinner ? t("Remove & continue", "সরিয়ে চালিয়ে যান") : t("Nice!", "দারুণ!")}
            </button>
          </GlassCard>
        </div>
      )}
    </ToolPage>
  );
}
