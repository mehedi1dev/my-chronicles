import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Modal from "../ui/Modal";
import { prophetsJourney } from "../../data/faith";
import { useT } from "../../i18n";

const N = prophetsJourney.length;
// Colour along the road: teal at Adam → amber at Muhammad ﷺ
const tone = (i) => `color-mix(in srgb, var(--color-amber) ${Math.round((i / (N - 1)) * 100)}%, var(--color-teal))`;
// "Nuh (Noah)" → "Nuh", "নূহ (আ.)" → "নূহ" for the map labels
const short = (s) => s.replace(/\s*\([^)]*\)\s*$/, "");

/* ---------- The journey as a winding road: each node carries its name and short title ---------- */
function JourneyMap({ onOpen }) {
  const t = useT();
  const wrap = useRef(null);
  const [w, setW] = useState(960); // same on server and first client render, then measured
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(wrap.current);
    return () => ro.disconnect();
  }, []);

  const cols = w >= 860 ? 7 : w >= 560 ? 5 : w >= 330 ? 3 : 2;
  const lw = Math.min(136, Math.floor((w - 44 - 6 * (cols - 1)) / cols)); // label card width
  const padX = lw / 2 + 22; // room for the U-turn outside the edge cards
  const rowH = cols <= 3 ? 140 : 146;
  const top = 22;
  const rows = Math.ceil(N / cols);
  const H = top + (rows - 1) * rowH + 118;
  const gap = (w - padX * 2) / (cols - 1);
  const pts = prophetsJourney.map((_, i) => {
    const r = Math.floor(i / cols), c = i % cols;
    return [padX + (r % 2 ? cols - 1 - c : c) * gap, top + r * rowH];
  });
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < N; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    if (y0 === y1) d += ` L${x1},${y1}`;
    else {
      const b = ((x0 > w / 2 ? 1 : -1) * (lw / 2 + 10)) / 0.75; // U-turn swings just past the card
      d += ` C${x0 + b},${y0} ${x1 + b},${y1} ${x1},${y1}`;
    }
  }

  return (
    <div ref={wrap} className="relative w-full" style={{ height: H }}>
      <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} className="absolute inset-0 block overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="pj-road" x1="0" y1="0" x2="0" y2={H} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--color-teal)" />
            <stop offset="1" stopColor="var(--color-amber)" />
          </linearGradient>
        </defs>
        <path d={d} fill="none" stroke="currentColor" strokeOpacity=".07" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} fill="none" stroke="url(#pj-road)" strokeWidth="2.5" strokeDasharray="1 8" strokeLinecap="round" />
      </svg>

      <ol aria-label={t("The prophets, from Adam to Muhammad ﷺ", "নবীগণ, আদম (আ.) থেকে মুহাম্মদ ﷺ")}>
        {prophetsJourney.map((p, i) => {
          const [x, y] = pts[i];
          const last = i === N - 1;
          const ds = last ? 36 : 28; // node size
          const name = t.tr(p, "name");
          return (
            <li key={p.name} className="absolute" style={{ left: x - lw / 2, top: y - ds / 2, width: lw }}>
              <button onClick={() => onOpen(i)} className="pj-stop flex w-full flex-col items-center text-center outline-none">
                <span
                  className="pj-dot flex shrink-0 items-center justify-center rounded-full border-[2.5px] font-mono font-bold"
                  style={{
                    width: ds,
                    height: ds,
                    fontSize: last ? 13 : 11,
                    borderColor: tone(i),
                    ...(last && { background: tone(i), color: "var(--color-ink)" }),
                  }}
                >
                  {t.num(i + 1)}
                </span>
                <span className="pj-card mt-1.5 w-full rounded-lg border border-current/8 px-1.5 py-1 leading-tight">
                  <span className="flex flex-wrap items-baseline justify-center gap-x-1.5">
                    <span className="font-display text-[12px] font-semibold">{last ? name : short(name)}</span>
                    <span dir="rtl" lang="ar" className="font-arabic text-[14px] opacity-60">{p.arabic}</span>
                  </span>
                  <span
                    className="pj-clamp mt-0.5 text-[10.5px] leading-snug opacity-65"
                    style={{ "--pj-lines": cols === 3 ? 4 : 3 }}
                  >
                    {t.tr(p, "topic")}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* "2:31" → Qur'an 2:31 · "B:3207" → Sahih al-Bukhari 3207 */
function refLabel(ref, t) {
  if (ref.startsWith("B:")) return t(`Sahih al-Bukhari ${ref.slice(2)}`, `সহীহ বুখারী ${t.num(ref.slice(2))}`);
  return t(`Qur'an ${ref}`, `কুরআন ${t.num(ref)}`);
}

/* ---------- Details modal: title, points with references, and the road on either side ---------- */
function ProphetModal({ index, onClose, onGo }) {
  const t = useT();
  const open = index !== null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "ArrowRight" && index < N - 1) onGo(index + 1);
      if (e.key === "ArrowLeft" && index > 0) onGo(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, index, onGo]);

  const p = open ? prophetsJourney[index] : null;
  const prev = open && index > 0 ? prophetsJourney[index - 1] : null;
  const next = open && index < N - 1 ? prophetsJourney[index + 1] : null;
  const dot = (
    <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: open ? tone(index) : undefined }} />
  );

  return (
    <Modal open={open} onClose={onClose} wide>
      {p && (
        <div key={index}>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-50">
            {t(`Prophet ${index + 1} of ${N}`, `নবী ${t.num(index + 1)} / ${t.num(N)}`)}
          </p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 pr-10">
            <h3 className="font-display text-2xl font-bold">{t.tr(p, "name")}</h3>
            <p dir="rtl" lang="ar" className="font-arabic text-[28px] leading-[1.6]">{p.arabic}</p>
          </div>

          <p
            className="mt-4 rounded-2xl px-4 py-3 text-sm font-medium leading-relaxed"
            style={{ background: `color-mix(in srgb, ${tone(index)} 14%, transparent)` }}
          >
            {t.tr(p, "topic")}
          </p>

          <p className="mt-6 mb-3 font-mono text-[11px] uppercase tracking-[0.2em] opacity-50">{t("Key points", "মূল কথা")}</p>
          <ul className="space-y-2.5">
            {(p.points || []).map((pt) => (
              <li key={pt.ref + pt.en} className="flex gap-3 text-sm leading-relaxed">
                {dot}
                <span>
                  <span className="opacity-85">{t(pt.en, pt.bn)}</span>{" "}
                  <span
                    className="ml-0.5 inline-block whitespace-nowrap rounded-full px-2 py-px align-[1px] font-mono text-[10.5px]"
                    style={{ background: "color-mix(in srgb, currentColor 7%, transparent)", color: "var(--tx-teal)" }}
                  >
                    {refLabel(pt.ref, t)}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          {p.lesson && (
            <div className="mt-5 rounded-2xl bg-current/4 px-4 py-3">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.2em]" style={{ color: "var(--tx-amber)" }}>
                {t("My notes", "আমার নোট")}
              </p>
              <p className="mt-1 text-sm leading-relaxed opacity-90">{t(p.lesson.en, p.lesson.bn)}</p>
            </div>
          )}

          {/* where this prophet sits on the road */}
          <div className="mt-7 border-t border-current/10 pt-5">
            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={() => prev && onGo(index - 1)}
                disabled={!prev}
                className="flex min-w-0 items-center gap-1 rounded-full border border-current/15 px-3 py-1.5 hover:bg-current/5 disabled:opacity-30"
              >
                <ChevronLeft size={13} className="shrink-0" />
                <span className="truncate">{prev ? short(t.tr(prev, "name")) : t("Start", "শুরু")}</span>
              </button>
              <span className="h-0.5 flex-1 rounded-full" style={{ background: `linear-gradient(90deg, ${tone(Math.max(index - 1, 0))}, ${tone(index)})` }} />
              <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: tone(index) }} />
              <span className="h-0.5 flex-1 rounded-full" style={{ background: `linear-gradient(90deg, ${tone(index)}, ${tone(Math.min(index + 1, N - 1))})` }} />
              <button
                onClick={() => next && onGo(index + 1)}
                disabled={!next}
                className="flex min-w-0 items-center gap-1 rounded-full border border-current/15 px-3 py-1.5 hover:bg-current/5 disabled:opacity-30"
              >
                <span className="truncate">{next ? short(t.tr(next, "name")) : t("End", "শেষ")}</span>
                <ChevronRight size={13} className="shrink-0" />
              </button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function ProphetsJourney() {
  const t = useT();
  const [sel, setSel] = useState(null);
  const close = useCallback(() => setSel(null), []);

  return (
    <div className="mx-auto max-w-5xl">
      <p className="mb-6 text-center text-xs opacity-55">{t("Tap any stop on the road to read about that prophet.", "পথের যেকোনো বিন্দুতে চাপুন — সেই নবীর বিবরণ খুলবে।")}</p>
      <JourneyMap onOpen={setSel} />
      <ProphetModal index={sel} onClose={close} onGo={setSel} />
    </div>
  );
}
