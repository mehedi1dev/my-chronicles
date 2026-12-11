import { motion } from "framer-motion";
import { Search, Compass, Footprints, Leaf, Sparkles, Heart } from "lucide-react";
import { useT } from "../../i18n";

const ICONS = { search: Search, compass: Compass, footprints: Footprints, leaf: Leaf, sparkles: Sparkles };
const COLORS = ["var(--color-coral)", "var(--color-amber)", "var(--color-teal)", "#22a06b", "var(--color-violet)"];

// Principles hung like knots on one thread: a wave across the page on large
// screens, a vertical thread on phones. Cards alternate above/below the wave.
export default function WorkPrinciples({ principles }) {
  const n = principles.length;

  return (
    <div className="relative">
      {/* ---------- large screens: horizontal wave ----------
          A 3-row grid: cards above | the thread band | cards below. The band is
          one shared row, so every knot sits exactly on the wave, and cards stay
          a clear gap away from it however tall their text is. Cards are wider
          than their column; neighbours alternate up/down, so they never collide. */}
      <div className="hidden lg:grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gridTemplateRows: "auto 120px auto" }}>
        <svg className="pointer-events-none" style={{ gridColumn: "1 / -1", gridRow: 2 }} width="100%" height="120" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
          <motion.path
            d={`M0 60 ${Array.from({ length: n }, (_, i) => {
              const x = ((i + 0.5) / n) * 1000;
              const cx = x - 500 / n;
              return `Q ${cx} ${i % 2 ? 100 : 20} ${x} 60`;
            }).join(" ")} T 1000 60`}
            fill="none"
            stroke="url(#threadGrad)"
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
          />
          <defs>
            <linearGradient id="threadGrad" x1="0" x2="1">
              {COLORS.map((c, i) => <stop key={i} offset={i / (COLORS.length - 1)} stopColor={c} />)}
            </linearGradient>
          </defs>
        </svg>

        {principles.map((p, i) => {
          const Icon = ICONS[p.icon] || Heart;
          const color = COLORS[i % COLORS.length];
          const up = i % 2 === 0;
          const dashed = { background: `repeating-linear-gradient(to bottom, ${color} 0 4px, transparent 4px 8px)` };
          return [
            // the card, with a string that runs from it towards the band
            <motion.div
              key={`card-${p.title}`}
              initial={{ opacity: 0, y: up ? -16 : 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 + i * 0.12 }}
              className={`flex flex-col items-center ${up ? "justify-end" : "justify-start"}`}
              style={{ gridColumn: i + 1, gridRow: up ? 1 : 3 }}
            >
              {!up && <span className="h-10 w-px shrink-0" style={dashed} />}
              <div className="w-[250px] max-w-none">
                <PrincipleCard p={p} i={i} Icon={Icon} color={color} />
              </div>
              {up && <span className="h-10 w-px shrink-0" style={dashed} />}
            </motion.div>,
            // the knot on the thread, plus the half-string inside the band
            <div key={`knot-${p.title}`} className="relative" style={{ gridColumn: i + 1, gridRow: 2 }}>
              <span className={`absolute left-1/2 w-px -translate-x-1/2 ${up ? "bottom-1/2 top-0" : "top-1/2 bottom-0"}`} style={dashed} />
              <span className="absolute left-1/2 top-1/2 z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-[var(--color-paper)] dark:ring-[var(--color-ink)]" style={{ background: color }} />
            </div>,
          ];
        })}
      </div>

      {/* ---------- phones & tablets: vertical thread ---------- */}
      <div className="relative space-y-4 pl-8 lg:hidden">
        <span className="absolute bottom-2 left-[11px] top-2 w-[3px] rounded-full" style={{ background: `linear-gradient(${COLORS.join(", ")})` }} aria-hidden="true" />
        {principles.map((p, i) => {
          const Icon = ICONS[p.icon] || Heart;
          const color = COLORS[i % COLORS.length];
          return (
            <motion.div key={p.title} initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="relative">
              <span className="absolute -left-[27px] top-5 h-4 w-4 rounded-full ring-4 ring-[var(--color-paper)] dark:ring-[var(--color-ink)]" style={{ background: color }} />
              <PrincipleCard p={p} i={i} Icon={Icon} color={color} />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function PrincipleCard({ p, i, Icon, color }) {
  const t = useT();
  return (
    <div className="glass relative w-full rounded-2xl border-current/10 p-4 transition-transform duration-300 hover:-translate-y-1">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full" style={{ background: `color-mix(in srgb, ${color} 18%, transparent)` }}>
          <Icon size={15} style={{ color }} />
        </span>
        <span className="font-mono text-[10px] opacity-45">{t.num(`0${i + 1}`)}</span>
      </div>
      <p className="mt-2.5 font-display text-[15px] font-semibold leading-snug">{t.tr(p, "title")}</p>
      <p className="mt-1 text-[13px] leading-relaxed opacity-70">{t.tr(p, "detail")}</p>
    </div>
  );
}
