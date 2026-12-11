import { useState } from "react";
import { ArrowRightLeft, Copy, Check, Info } from "lucide-react";
import ToolPage from "../../components/ui/ToolPage";
import GlassCard from "../../components/ui/GlassCard";
import { useT } from "../../i18n";

// Every unit expressed in square feet. Katha/bigha use the standard
// Bangladesh survey values (1 katha = 720 sq ft, 1 bigha = 20 katha).
const UNITS = [
  { id: "decimal", name: "Decimal", bn: "শতাংশ / শতক", sqft: 435.6 },
  { id: "katha", name: "Katha", bn: "কাঠা", sqft: 720 },
  { id: "bigha", name: "Bigha", bn: "বিঘা", sqft: 14400 },
  { id: "acre", name: "Acre", bn: "একর", sqft: 43560 },
  { id: "chotak", name: "Chotak", bn: "ছটাক", sqft: 45 },
  { id: "ojutangsho", name: "Ojutangsho", bn: "অযুতাংশ", sqft: 43.56 },
  { id: "sqft", name: "Square feet", bn: "বর্গফুট", sqft: 1 },
  { id: "sqyd", name: "Square yard (gaj)", bn: "বর্গগজ", sqft: 9 },
  { id: "sqm", name: "Square meter", bn: "বর্গমিটার", sqft: 10.7639104 },
  { id: "hectare", name: "Hectare", bn: "হেক্টর", sqft: 107639.104 },
];

const REFERENCE = [
  "1 katha = 720 sq ft = 1.65 decimal = 16 chotak",
  "1 bigha = 20 katha = 33 decimal = 14,400 sq ft",
  "1 acre = 100 decimal = 3.03 bigha = 60.5 katha",
  "1 decimal = 435.6 sq ft = 100 ojutangsho",
  "1 hectare = 2.47 acre = 247 decimal",
];

const REFERENCE_BN = [
  "১ কাঠা = ৭২০ বর্গফুট = ১.৬৫ শতাংশ = ১৬ ছটাক",
  "১ বিঘা = ২০ কাঠা = ৩৩ শতাংশ = ১৪,৪০০ বর্গফুট",
  "১ একর = ১০০ শতাংশ = ৩.০৩ বিঘা = ৬০.৫ কাঠা",
  "১ শতাংশ = ৪৩৫.৬ বর্গফুট = ১০০ অযুতাংশ",
  "১ হেক্টর = ২.৪৭ একর = ২৪৭ শতাংশ",
];

function fmt(n) {
  if (!Number.isFinite(n)) return "—";
  if (n === 0) return "0";
  const abs = Math.abs(n);
  const digits = abs >= 1000 ? 2 : abs >= 1 ? 4 : 6;
  return n.toLocaleString("en-US", { maximumFractionDigits: digits });
}

export default function LandConverter() {
  const t = useT();
  // In Bangla the Bangla unit name leads, with the English name alongside.
  const unitMain = (u) => (t.lang === "bn" ? u.bn : u.name);
  const unitAlt = (u) => (t.lang === "bn" ? u.name : u.bn);
  const [value, setValue] = useState("1");
  const [from, setFrom] = useState("katha");
  const [copied, setCopied] = useState(null);

  const amount = parseFloat(value);
  const base = UNITS.find((u) => u.id === from);
  const sqft = Number.isFinite(amount) ? amount * base.sqft : NaN;

  const copy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(null), 1200);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <ToolPage
      name={t("Land converter", "জমির মাপ")}
      title={t("Land unit converter", "জমির মাপ রূপান্তর")}
      subtitle={t("Convert Bangladeshi land measurements — decimal (shotangsho), katha, bigha, acre and more — instantly.", "বাংলাদেশের জমির মাপ — শতাংশ (শতক), কাঠা, বিঘা, একর ও আরও অনেক একক — মুহূর্তেই রূপান্তর করুন।")}
      seoTitle={t("Land Unit Converter Bangladesh — Decimal, Katha, Bigha, Acre", "জমির মাপ রূপান্তর — শতাংশ, কাঠা, বিঘা, একর ক্যালকুলেটর")}
      seoDescription={t("Free Bangladesh land measurement converter: decimal (shotangsho), katha, bigha, acre, chotak, ojutangsho, square feet, square meter and hectare.", "ফ্রি জমির মাপ ক্যালকুলেটর: শতাংশ (শতক), কাঠা, বিঘা, একর, ছটাক, অযুতাংশ, বর্গফুট, বর্গমিটার ও হেক্টরের মধ্যে সহজে জমির পরিমাপ রূপান্তর করুন।")}
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div>
          <GlassCard className="flex flex-wrap items-center gap-3 border-current/10 p-5">
            <input
              type="number"
              inputMode="decimal"
              min="0"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-label={t("Amount", "পরিমাণ")}
              className="w-40 flex-1 rounded-xl border border-current/15 bg-transparent px-4 py-3 font-display text-2xl font-semibold outline-none focus:border-[var(--color-amber)]"
            />
            <ArrowRightLeft size={18} className="opacity-40" />
            <select
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              aria-label={t("From unit", "যে একক থেকে")}
              className="rounded-xl border border-current/15 bg-transparent px-4 py-3 text-sm font-medium outline-none focus:border-[var(--color-amber)]"
            >
              {UNITS.map((u) => (
                <option key={u.id} value={u.id} className="bg-[var(--color-paper)] text-[var(--color-ink)]">
                  {unitMain(u)} ({unitAlt(u)})
                </option>
              ))}
            </select>
          </GlassCard>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {UNITS.filter((u) => u.id !== from).map((u) => {
              const result = t.num(fmt(sqft / u.sqft));
              return (
                <GlassCard key={u.id} className="flex items-center justify-between gap-3 border-current/10 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-display text-xl font-semibold">{result}</p>
                    <p className="text-xs opacity-60">{unitMain(u)} · {unitAlt(u)}</p>
                  </div>
                  <button
                    onClick={() => copy(u.id, `${result} ${unitMain(u)}`)}
                    aria-label={t(`Copy ${u.name} value`, `${u.bn}-এর মান কপি করুন`)}
                    className="shrink-0 rounded-lg p-2 opacity-60 hover:bg-current/10 hover:opacity-100"
                  >
                    {copied === u.id ? <Check size={15} style={{ color: "var(--tx-teal)" }} /> : <Copy size={15} />}
                  </button>
                </GlassCard>
              );
            })}
          </div>
        </div>

        <GlassCard className="h-fit border-current/10 p-5">
          <p className="font-display font-semibold">{t("Quick reference", "এক নজরে হিসাব")}</p>
          <ul className="mt-3 space-y-2 text-sm opacity-80">
            {(t.lang === "bn" ? REFERENCE_BN : REFERENCE).map((r) => <li key={r} className="font-mono text-xs leading-relaxed">{r}</li>)}
          </ul>
          <p className="mt-4 flex items-start gap-2 text-xs opacity-60">
            <Info size={13} className="mt-0.5 shrink-0" />
            {t("Standard survey values. Some regions use local sizes (e.g. a local bigha or kani), so confirm with your deed or land office.", "এগুলো প্রচলিত সার্ভে মাপ। কিছু এলাকায় স্থানীয় মাপ চলে (যেমন স্থানীয় বিঘা বা কানি), তাই দলিল বা ভূমি অফিস থেকে নিশ্চিত হয়ে নিন।")}
          </p>
        </GlassCard>
      </div>
    </ToolPage>
  );
}
