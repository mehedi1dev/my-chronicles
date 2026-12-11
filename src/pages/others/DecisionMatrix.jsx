import { Plus, Trash2, Trophy, RotateCcw } from "lucide-react";
import ToolPage from "../../components/ui/ToolPage";
import GlassCard from "../../components/ui/GlassCard";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { useT } from "../../i18n";

// Weighted decision matrix: each criterion has a weight (1–5), each option gets a
// score (1–10) per criterion. Total = Σ weight × score, shown as % of the maximum.
const EXAMPLE = {
  en: { options: ["Job offer A", "Job offer B"], criteria: [["Salary", 5], ["Commute", 3], ["Growth", 4], ["Work–life balance", 4]] },
  bn: { options: ["চাকরি ক", "চাকরি খ"], criteria: [["বেতন", 5], ["যাতায়াত", 3], ["শেখার সুযোগ", 4], ["কাজ ও জীবনের ভারসাম্য", 4]] },
};
const build = (lang) => {
  const ex = EXAMPLE[lang];
  return { options: ex.options, criteria: ex.criteria.map(([name, weight]) => ({ name, weight, scores: ex.options.map(() => 5) })) };
};

const input = "w-full rounded-lg border border-current/15 bg-transparent px-2.5 py-1.5 text-sm outline-none focus:border-[var(--color-amber)]";

export default function DecisionMatrix() {
  const t = useT();
  const [saved, setSaved] = useLocalStorage("decision-matrix", null);
  const data = saved ?? build(t.lang);
  const set = (fn) => setSaved(fn(structuredClone(data)));

  const max = data.criteria.reduce((s, c) => s + c.weight * 10, 0) || 1;
  const totals = data.options.map((_, oi) => data.criteria.reduce((s, c) => s + c.weight * (c.scores[oi] ?? 0), 0));
  const best = Math.max(...totals);
  const winners = totals.filter((x) => x === best).length;

  return (
    <ToolPage
      name={t("Decision helper", "সিদ্ধান্ত সহায়ক")}
      title={t("Pros & cons, weighted", "ভালো-মন্দের ওজনদার হিসাব")}
      subtitle={t(
        "Stuck between choices? List what matters, weigh it, score each option — the maths picks the winner.",
        "কোনটা বেছে নেবেন বুঝতে পারছেন না? কী জরুরি তা লিখুন, গুরুত্ব দিন, প্রতিটি বিকল্পকে নম্বর দিন — বাকি হিসাব আমার।"
      )}
    >
      <GlassCard className="overflow-x-auto border-current/10 p-4 sm:p-6">
        <table className="w-full min-w-[520px] border-separate border-spacing-y-2 text-sm">
          <thead>
            <tr>
              <th className="w-[34%] text-left font-mono text-[11px] uppercase tracking-wide opacity-60">{t("What matters", "কী জরুরি")}</th>
              <th className="w-24 text-left font-mono text-[11px] uppercase tracking-wide opacity-60">{t("Weight", "গুরুত্ব")}</th>
              {data.options.map((o, oi) => (
                <th key={oi} className="px-1">
                  <div className="flex items-center gap-1">
                    <input
                      value={o}
                      onChange={(e) => set((d) => ((d.options[oi] = e.target.value), d))}
                      aria-label={t("Option name", "বিকল্পের নাম")}
                      className={`${input} font-semibold`}
                    />
                    {data.options.length > 2 && (
                      <button
                        onClick={() => set((d) => (d.options.splice(oi, 1), d.criteria.forEach((c) => c.scores.splice(oi, 1)), d))}
                        aria-label={t("Remove option", "বিকল্প মুছুন")}
                        className="rounded p-1 opacity-50 hover:opacity-100"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </th>
              ))}
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            {data.criteria.map((c, ci) => (
              <tr key={ci}>
                <td className="pr-2">
                  <input value={c.name} onChange={(e) => set((d) => ((d.criteria[ci].name = e.target.value), d))} aria-label={t("Criterion", "বিষয়")} className={input} />
                </td>
                <td className="pr-2">
                  <select value={c.weight} onChange={(e) => set((d) => ((d.criteria[ci].weight = +e.target.value), d))} aria-label={t("Weight", "গুরুত্ব")} className={input}>
                    {[1, 2, 3, 4, 5].map((w) => <option key={w} value={w}>{"★".repeat(w)}</option>)}
                  </select>
                </td>
                {data.options.map((_, oi) => (
                  <td key={oi} className="px-1">
                    <div className="flex items-center gap-2">
                      <input
                        type="range" min={1} max={10}
                        value={c.scores[oi] ?? 5}
                        onChange={(e) => set((d) => ((d.criteria[ci].scores[oi] = +e.target.value), d))}
                        aria-label={`${o(data, oi)} — ${c.name}`}
                        className="w-full accent-[var(--color-amber)]"
                      />
                      <span className="w-6 text-right font-mono text-xs">{t.num(c.scores[oi] ?? 5)}</span>
                    </div>
                  </td>
                ))}
                <td>
                  {data.criteria.length > 1 && (
                    <button onClick={() => set((d) => (d.criteria.splice(ci, 1), d))} aria-label={t("Remove criterion", "বিষয় মুছুন")} className="rounded p-1 opacity-50 hover:opacity-100">
                      <Trash2 size={13} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => set((d) => (d.criteria.push({ name: "", weight: 3, scores: d.options.map(() => 5) }), d))} className="flex items-center gap-1.5 rounded-full border border-current/15 px-3.5 py-1.5 text-sm hover:bg-current/10">
            <Plus size={14} /> {t("Add criterion", "বিষয় যোগ করুন")}
          </button>
          {data.options.length < 5 && (
            <button onClick={() => set((d) => (d.options.push(t(`Option ${d.options.length + 1}`, `বিকল্প ${t.num(d.options.length + 1)}`)), d.criteria.forEach((c) => c.scores.push(5)), d))} className="flex items-center gap-1.5 rounded-full border border-current/15 px-3.5 py-1.5 text-sm hover:bg-current/10">
              <Plus size={14} /> {t("Add option", "বিকল্প যোগ করুন")}
            </button>
          )}
          <button onClick={() => setSaved(null)} className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm opacity-60 hover:opacity-100">
            <RotateCcw size={14} /> {t("Reset example", "উদাহরণে ফিরুন")}
          </button>
        </div>
      </GlassCard>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.options.map((o, oi) => {
          const pct = Math.round((totals[oi] / max) * 100);
          const win = totals[oi] === best && winners === 1;
          return (
            <GlassCard key={oi} className={`border-current/10 p-5 ${win ? "ring-2 ring-[var(--color-amber)]" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <p className="truncate font-display font-semibold">{o || "—"}</p>
                {win && <Trophy size={18} style={{ color: "var(--tx-amber)" }} />}
              </div>
              <p className="mt-2 font-display text-3xl font-bold">{t.num(pct)}%</p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-current/10">
                <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: win ? "var(--color-amber)" : "var(--color-teal)" }} />
              </div>
              <p className="mt-2 font-mono text-[11px] opacity-55">{t(`${totals[oi]} of ${max} points`, `${t.num(max)}-এর মধ্যে ${t.num(totals[oi])} পয়েন্ট`)}</p>
            </GlassCard>
          );
        })}
      </div>
      {winners > 1 && <p className="mt-4 text-center text-sm opacity-65">{t("It's a tie — adjust a weight to break it.", "সমান সমান — কোনো একটার গুরুত্ব বদলে দেখুন।")}</p>}
    </ToolPage>
  );
}

const o = (data, i) => data.options[i];
