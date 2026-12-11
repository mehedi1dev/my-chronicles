import { useCallback, useEffect, useState } from "react";
import { Copy, Check, RefreshCw, ShieldCheck, Fingerprint, KeyRound } from "lucide-react";
import ToolPage from "../../components/ui/ToolPage";
import GlassCard from "../../components/ui/GlassCard";
import { useT } from "../../i18n";

const SETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/~",
};
const AMBIGUOUS = /[O0Il1|]/g;
const URL_SAFE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";

// Unbiased random index using the browser's cryptographic RNG.
function randomIndex(max) {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf); while (buf[0] >= limit);
  return buf[0] % max;
}
const pick = (chars, n) => Array.from({ length: n }, () => chars[randomIndex(chars.length)]).join("");

function makePassword(length, opts) {
  const sets = Object.keys(SETS).filter((k) => opts[k]).map((k) => (opts.noAmbiguous ? SETS[k].replace(AMBIGUOUS, "") : SETS[k]));
  if (sets.length === 0) return "";
  // Guarantee one character from every chosen set, then shuffle.
  const chars = [...sets.map((s) => pick(s, 1)), ...pick(sets.join(""), Math.max(0, length - sets.length))];
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function strength(length, opts) {
  const pool = Object.keys(SETS).filter((k) => opts[k]).reduce((n, k) => n + SETS[k].length, 0);
  const bits = pool ? Math.round(length * Math.log2(pool)) : 0;
  if (bits < 40) return { bits, label: "Weak", labelBn: "দুর্বল", color: "var(--tx-coral)", pct: 20 };
  if (bits < 60) return { bits, label: "Fair", labelBn: "মোটামুটি", color: "var(--tx-amber)", pct: 45 };
  if (bits < 90) return { bits, label: "Strong", labelBn: "শক্তিশালী", color: "var(--tx-teal)", pct: 75 };
  return { bits, label: "Very strong", labelBn: "খুবই শক্তিশালী", color: "var(--tx-teal)", pct: 100 };
}

function CopyButton({ text, label = "Copy" }) {
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1200);
        } catch { /* clipboard blocked */ }
      }}
      aria-label={label}
      className="shrink-0 rounded-lg p-2 opacity-60 hover:bg-current/10 hover:opacity-100"
    >
      {done ? <Check size={15} style={{ color: "var(--tx-teal)" }} /> : <Copy size={15} />}
    </button>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[var(--color-amber)]" />
      {label}
    </label>
  );
}

export default function PasswordGenerator() {
  const t = useT();
  const [length, setLength] = useState(20);
  const [opts, setOpts] = useState({ upper: true, lower: true, digits: true, symbols: true, noAmbiguous: false });
  const [password, setPassword] = useState("");
  const [count, setCount] = useState(5);
  const [ids, setIds] = useState([]);
  const [nano, setNano] = useState("");

  const regenerate = useCallback(() => setPassword(makePassword(length, opts)), [length, opts]);
  useEffect(regenerate, [regenerate]);
  useEffect(() => setIds(Array.from({ length: count }, uuid)), [count]);
  useEffect(() => setNano(pick(URL_SAFE, 21)), []);

  const s = strength(length, opts);
  const setOpt = (k) => (v) => setOpts((o) => ({ ...o, [k]: v }));

  return (
    <ToolPage
      name={t("Generator", "জেনারেটর")}
      title={t("Password & UUID generator", "পাসওয়ার্ড ও UUID জেনারেটর")}
      subtitle={t("Strong passwords, UUIDs and short IDs — generated in your browser with a cryptographic random source. Nothing is sent anywhere.", "শক্তিশালী পাসওয়ার্ড, UUID আর শর্ট আইডি — আপনার ব্রাউজারেই ক্রিপ্টোগ্রাফিক র‍্যান্ডম সোর্স দিয়ে তৈরি। কোথাও কিছু পাঠানো হয় না।")}
      seoTitle={t("Password & UUID Generator", "পাসওয়ার্ড জেনারেটর ও UUID জেনারেটর")}
      seoDescription={t("Generate strong random passwords with a strength meter, plus UUID v4 and nanoid-style IDs, securely in your browser.", "ফ্রি পাসওয়ার্ড জেনারেটর: শক্তি যাচাইসহ শক্তিশালী র‍্যান্ডম পাসওয়ার্ড, UUID v4 ও nanoid-স্টাইল আইডি তৈরি করুন — নিরাপদে, আপনার ব্রাউজারেই।")}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <GlassCard className="min-w-0 border-current/10 p-5">
          <p className="flex items-center gap-2 font-display font-semibold"><KeyRound size={16} style={{ color: "var(--tx-amber)" }} /> {t("Password", "পাসওয়ার্ড")}</p>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-current/15 p-2 pl-4">
            <p className="min-w-0 flex-1 break-all font-mono text-base">{password || t("Pick at least one character type", "অন্তত এক ধরনের অক্ষর বেছে নিন")}</p>
            <button onClick={regenerate} aria-label={t("Generate new password", "নতুন পাসওয়ার্ড তৈরি করুন")} className="shrink-0 rounded-lg p-2 opacity-60 hover:bg-current/10 hover:opacity-100">
              <RefreshCw size={15} />
            </button>
            <CopyButton text={password} label={t("Copy password", "পাসওয়ার্ড কপি করুন")} />
          </div>

          <div className="mt-3">
            <div className="h-1.5 overflow-hidden rounded-full bg-current/10">
              <div className="h-full rounded-full transition-all" style={{ width: `${s.pct}%`, background: s.color }} />
            </div>
            <p className="mt-1.5 flex items-center gap-1 text-xs opacity-70">
              <ShieldCheck size={12} style={{ color: s.color }} /> {t.tr(s, "label")} · {t(`about ${s.bits} bits of entropy`, `প্রায় ${t.num(s.bits)} বিট এনট্রপি`)}
            </p>
          </div>

          <label className="mt-5 block text-sm">
            <span className="flex justify-between"><span className="font-medium">{t("Length", "দৈর্ঘ্য")}</span><span className="font-mono">{t.num(length)}</span></span>
            <input type="range" min="6" max="64" value={length} onChange={(e) => setLength(Number(e.target.value))} className="mt-2 w-full accent-[var(--color-amber)]" />
          </label>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Toggle checked={opts.upper} onChange={setOpt("upper")} label={t("A–Z uppercase", "A–Z বড় হাতের অক্ষর")} />
            <Toggle checked={opts.lower} onChange={setOpt("lower")} label={t("a–z lowercase", "a–z ছোট হাতের অক্ষর")} />
            <Toggle checked={opts.digits} onChange={setOpt("digits")} label={t("0–9 numbers", "0–9 সংখ্যা")} />
            <Toggle checked={opts.symbols} onChange={setOpt("symbols")} label={t("!@# symbols", "!@# চিহ্ন")} />
            <Toggle checked={opts.noAmbiguous} onChange={setOpt("noAmbiguous")} label={t("Avoid look-alikes (O0Il1)", "একই রকম দেখতে অক্ষর বাদ দিন (O0Il1)")} />
          </div>
        </GlassCard>

        <div className="min-w-0 space-y-5">
          <GlassCard className="border-current/10 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 font-display font-semibold"><Fingerprint size={16} style={{ color: "var(--tx-teal)" }} /> UUID v4</p>
              <div className="flex items-center gap-2 text-xs">
                <select value={count} onChange={(e) => setCount(Number(e.target.value))} aria-label={t("How many UUIDs", "কতগুলো UUID")} className="rounded-lg border border-current/15 bg-transparent px-2 py-1">
                  {[1, 5, 10, 20].map((n) => <option key={n} value={n} className="bg-[var(--color-paper)] text-[var(--color-ink)]">{t.num(n)}</option>)}
                </select>
                <button onClick={() => setIds(Array.from({ length: count }, uuid))} aria-label={t("Generate new UUIDs", "নতুন UUID তৈরি করুন")} className="rounded-lg p-1.5 opacity-60 hover:bg-current/10 hover:opacity-100">
                  <RefreshCw size={14} />
                </button>
                <CopyButton text={ids.join("\n")} label={t("Copy all UUIDs", "সব UUID কপি করুন")} />
              </div>
            </div>
            <ul className="mt-3 space-y-1">
              {ids.map((id) => (
                <li key={id} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 hover:bg-current/5">
                  <code className="min-w-0 truncate font-mono text-xs sm:text-sm">{id}</code>
                  <CopyButton text={id} label={t("Copy UUID", "UUID কপি করুন")} />
                </li>
              ))}
            </ul>
          </GlassCard>

          <GlassCard className="border-current/10 p-5">
            <p className="font-display font-semibold">{t("Short ID (nanoid-style)", "শর্ট আইডি (nanoid-স্টাইল)")}</p>
            <p className="text-xs opacity-55">{t("21 URL-safe characters — great for links and database keys.", "২১টি URL-safe অক্ষর — লিংক আর ডেটাবেস কি-এর জন্য দারুণ।")}</p>
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-current/15 p-2 pl-4">
              <code className="min-w-0 flex-1 truncate font-mono text-sm">{nano}</code>
              <button onClick={() => setNano(pick(URL_SAFE, 21))} aria-label={t("Generate new short ID", "নতুন শর্ট আইডি তৈরি করুন")} className="rounded-lg p-2 opacity-60 hover:bg-current/10 hover:opacity-100">
                <RefreshCw size={15} />
              </button>
              <CopyButton text={nano} label={t("Copy short ID", "শর্ট আইডি কপি করুন")} />
            </div>
          </GlassCard>
        </div>
      </div>
    </ToolPage>
  );
}
