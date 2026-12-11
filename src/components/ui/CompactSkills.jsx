import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, MonitorSmartphone, Server, Database, Layers } from "lucide-react";
import { skillGroups } from "../../data/profile";
import { useT } from "../../i18n";

// The stack as a periodic table: every skill is an "element" with a number and
// a two-letter symbol, and each layer of the stack is its own coloured block.
// Hover (or tap) a layer in the legend to light up just that block.
const LAYER_META = {
  frontend: { icon: MonitorSmartphone, color: "var(--tx-coral)", note: "What people touch", noteBn: "যেটা মানুষ ছুঁয়ে দেখে" },
  backend: { icon: Server, color: "var(--tx-teal)", note: "Where the logic lives", noteBn: "যেখানে লজিকের বসবাস" },
  database: { icon: Database, color: "var(--tx-amber)", note: "Where it all rests", noteBn: "যেখানে সব ডেটা জমা থাকে" },
  "ai-tools": { icon: Sparkles, color: "var(--tx-violet)", note: "The clever helpers", noteBn: "বুদ্ধিমান সহকারীরা" },
};
const ORDER = ["frontend", "backend", "database", "ai-tools"];

// Hand-picked symbols; anything new in the db gets one automatically
// (or set "symbol" on the skill in db/profile.json).
const SYMBOLS = {
  React: "Re", "Next.js": "Nx", TypeScript: "Ts", JavaScript: "Js", Redux: "Rx", "React Query": "Rq",
  "Tailwind CSS": "Tw", "Ant Design": "Ad", "Material UI": "Mu", "Node.js": "Nd", "Express.js": "Ex",
  ".NET Core Web API (C#)": "Cs", "REST APIs": "Ra", Mongoose: "Mg", PostgreSQL: "Pg", MongoDB: "Mo",
  "SQL Server": "Sq", "Model Context Protocol (MCP)": "Mc", n8n: "N8", Git: "Gt", GitHub: "Gh", Figma: "Fg",
};
const symbolOf = (s) => {
  if (s.symbol) return s.symbol;
  if (SYMBOLS[s.name]) return SYMBOLS[s.name];
  const letters = s.name.replace(/[^A-Za-z0-9]/g, "");
  return letters.charAt(0).toUpperCase() + (letters.slice(1).match(/[a-z0-9]/i)?.[0] || "").toLowerCase();
};
// Short label under the symbol: drop the bracketed part of long names.
const shortName = (name) => name.replace(/\s*\(.*\)\s*/, " ").trim();

export default function CompactSkills() {
  const t = useT();
  const [focus, setFocus] = useState(null);
  const groups = [...skillGroups].sort((a, b) => {
    const ia = ORDER.indexOf(a.id), ib = ORDER.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  let n = 0;

  return (
    <div>
      {/* Legend: one chip per layer */}
      <div className="mb-8 flex flex-wrap justify-center gap-2" onMouseLeave={() => setFocus(null)}>
        {groups.map((g) => {
          const meta = LAYER_META[g.id] || { icon: Layers, color: "var(--tx-teal)" };
          const on = focus === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onMouseEnter={() => setFocus(g.id)}
              onClick={() => setFocus(on ? null : g.id)}
              aria-pressed={on}
              className="flex min-h-[32px] items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
              style={{
                borderColor: `color-mix(in srgb, ${meta.color} ${on ? 70 : 30}%, transparent)`,
                background: on ? `color-mix(in srgb, ${meta.color} 14%, transparent)` : "transparent",
              }}
            >
              <meta.icon size={13} style={{ color: meta.color }} />
              {t.tr(g, "title")}
              {meta.note && <span className="hidden opacity-75 sm:inline">· {t.tr(meta, "note")}</span>}
            </button>
          );
        })}
      </div>

      {/* The table: each layer is a block of element tiles */}
      <div className="flex flex-wrap items-start justify-center gap-x-6 gap-y-8">
        {groups.map((g) => {
          const meta = LAYER_META[g.id] || { icon: Layers, color: "var(--tx-teal)" };
          const dim = focus && focus !== g.id;
          const cols = g.skills.length >= 7 ? 3 : g.skills.length >= 4 ? 2 : 1;
          return (
            <div key={g.id} className="transition-opacity duration-300" style={{ opacity: dim ? 0.25 : 1 }}>
              <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider" style={{ color: meta.color }}>
                <meta.icon size={12} /> {t.tr(g, "title")}
              </p>
              <div className="grid gap-2 [--tile:5.25rem] sm:[--tile:6.25rem]" style={{ gridTemplateColumns: `repeat(${cols}, var(--tile))` }}>
                {g.skills.map((s) => {
                  n += 1;
                  const num = n;
                  return (
                    <motion.div
                      key={s.name}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true, margin: "-30px" }}
                      transition={{ delay: (num % 9) * 0.03 }}
                      whileHover={{ y: -4 }}
                      title={s.name}
                      className="relative flex aspect-square flex-col justify-between rounded-xl border p-2"
                      style={{
                        borderColor: `color-mix(in srgb, ${meta.color} 35%, transparent)`,
                        background: `color-mix(in srgb, ${meta.color} 8%, transparent)`,
                      }}
                    >
                      <span className="font-mono text-[10px] leading-none opacity-75">{t.num(num)}</span>
                      <span className="text-center font-display text-2xl font-bold leading-none sm:text-3xl" style={{ color: meta.color }}>{symbolOf(s)}</span>
                      <span className="line-clamp-2 text-center text-[11px] leading-tight opacity-85">{shortName(s.name)}</span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-8 text-center font-mono text-[11px] opacity-60">
        {t("Hover a layer to light it up · always adding new elements", "একটি স্তরে hover করে আলাদা করে দেখুন · নতুন element যোগ হচ্ছেই")}
      </p>
    </div>
  );
}
