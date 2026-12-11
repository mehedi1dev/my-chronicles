import { useState } from "react";
import { Copy, Check, ArrowLeftRight, Wand2 } from "lucide-react";
import ToolPage from "../../components/ui/ToolPage";
import GlassCard from "../../components/ui/GlassCard";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { useT } from "../../i18n";

// ---------- color math ----------
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function parseHex(s) {
  let h = String(s).trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
const toHex = ([r, g, b]) => `#${[r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("")}`;
function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}
function hslToRgb([h, s, l]) {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}
// WCAG 2 relative luminance and contrast ratio.
const lum = (rgb) => {
  const [r, g, b] = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// Nudge the text colour's lightness until it reaches `target` contrast.
function fixContrast(fg, bg, target = 4.5) {
  const [h, s, l] = rgbToHsl(fg);
  const darker = lum(bg) > 0.18;
  for (let step = 0; step <= 100; step++) {
    const nl = clamp(darker ? l - step : l + step, 0, 100);
    const rgb = hslToRgb([h, s, nl]);
    if (ratio(rgb, bg) >= target) return toHex(rgb);
  }
  return darker ? "#000000" : "#ffffff";
}

function CopyChip({ value }) {
  const t = useT();
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard?.writeText(value); setDone(true); setTimeout(() => setDone(false), 1200); }}
      className="flex w-full items-center justify-between gap-2 rounded-xl border border-current/10 px-3 py-2 font-mono text-sm hover:bg-current/5"
      aria-label={t(`Copy ${value}`, `${value} কপি করুন`)}
    >
      <span className="truncate">{value}</span>
      {done ? <Check size={14} style={{ color: "var(--tx-teal)" }} /> : <Copy size={14} className="opacity-60" />}
    </button>
  );
}

function Swatch({ hex, onPick, small }) {
  const t = useT();
  const dark = lum(parseHex(hex)) < 0.4;
  return (
    <button
      onClick={() => onPick(hex)}
      title={t(`Use ${hex}`, `${hex} ব্যবহার করুন`)}
      className={`flex items-end justify-center rounded-lg font-mono transition-transform hover:scale-105 ${small ? "h-12 text-[9px]" : "h-16 text-[10px]"}`}
      style={{ background: hex, color: dark ? "#fff" : "#0b0f19" }}
    >
      <span className="pb-1">{hex.toUpperCase()}</span>
    </button>
  );
}

function ColorField({ label, value, onChange }) {
  const [draft, setDraft] = useState(null);
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      <span className="mt-1.5 flex items-center gap-2">
        <input type="color" value={value} onChange={(e) => { onChange(e.target.value); setDraft(null); }} className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-current/15 bg-transparent p-1" aria-label={label} />
        <input
          value={draft ?? value.toUpperCase()}
          onChange={(e) => { setDraft(e.target.value); const rgb = parseHex(e.target.value); if (rgb) onChange(toHex(rgb)); }}
          onBlur={() => setDraft(null)}
          spellCheck={false}
          aria-label={`${label} HEX`}
          className="w-full rounded-xl border border-current/15 bg-transparent px-3 py-2.5 font-mono outline-none focus:border-[var(--color-amber)]"
        />
      </span>
    </label>
  );
}

export default function ColorContrast() {
  const t = useT();
  const [base, setBase] = useLocalStorage("color-base", "#3fbfb0");
  const [fg, setFg] = useLocalStorage("contrast-fg", "#f2a65a");
  const [bg, setBg] = useLocalStorage("contrast-bg", "#f7f5f0");

  const rgb = parseHex(base) || [0, 0, 0];
  const [h, s, l] = rgbToHsl(rgb);
  const shades = [95, 85, 75, 65, 55, 45, 35, 25, 15].map((nl) => toHex(hslToRgb([h, s, nl])));
  const harmonies = [
    { label: "Complementary", labelBn: "পরিপূরক", hues: [0, 180] },
    { label: "Analogous", labelBn: "সদৃশ", hues: [-30, 0, 30] },
    { label: "Triadic", labelBn: "ত্রিভুজ", hues: [0, 120, 240] },
    { label: "Split complementary", labelBn: "বিভক্ত পরিপূরক", hues: [0, 150, 210] },
  ];

  const fgRgb = parseHex(fg) || [0, 0, 0];
  const bgRgb = parseHex(bg) || [255, 255, 255];
  const r = ratio(fgRgb, bgRgb);
  const checks = [
    { label: "AA · normal text", labelBn: "AA · সাধারণ লেখা", need: 4.5 },
    { label: "AA · large text", labelBn: "AA · বড় লেখা", need: 3 },
    { label: "AAA · normal text", labelBn: "AAA · সাধারণ লেখা", need: 7 },
    { label: "AAA · large text", labelBn: "AAA · বড় লেখা", need: 4.5 },
  ];

  return (
    <ToolPage
      name={t("Color & Contrast", "রং ও কনট্রাস্ট")}
      title={t("Color & contrast", "রং ও কনট্রাস্ট")}
      subtitle={t(
        "Convert between HEX, RGB and HSL, build a palette from any colour, and check text contrast against WCAG — with a one-click fix.",
        "HEX, RGB আর HSL-এ রূপান্তর, যেকোনো রং থেকে প্যালেট, আর WCAG অনুযায়ী লেখার কনট্রাস্ট যাচাই — এক ক্লিকে ঠিক করার সুবিধা সহ।"
      )}
      seoTitle={t("Color Converter, Palette Generator & WCAG Contrast Checker", "রং রূপান্তর, প্যালেট জেনারেটর ও WCAG কনট্রাস্ট চেকার")}
      seoDescription={t(
        "Free colour tool: HEX ⇄ RGB ⇄ HSL converter, tints and shades, complementary, analogous and triadic palettes, and a WCAG AA/AAA contrast checker with automatic fix.",
        "ফ্রি রঙের টুল: HEX ⇄ RGB ⇄ HSL রূপান্তর, হালকা-গাঢ় শেড, পরিপূরক ও অন্যান্য প্যালেট, আর স্বয়ংক্রিয় সমাধান সহ WCAG AA/AAA কনট্রাস্ট চেকার।"
      )}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Converter + palette */}
        <GlassCard className="border-current/10 p-5 sm:p-6">
          <p className="font-display text-lg font-semibold">{t("Color & palette", "রং ও প্যালেট")}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_140px]">
            <div className="space-y-2">
              <ColorField label={t("Pick a color", "একটি রং বেছে নিন")} value={base} onChange={setBase} />
              <CopyChip value={base.toUpperCase()} />
              <CopyChip value={`rgb(${rgb.join(", ")})`} />
              <CopyChip value={`hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`} />
            </div>
            <div className="hidden rounded-2xl sm:block" style={{ background: base }} aria-hidden="true" />
          </div>

          <p className="mt-6 text-xs font-medium uppercase tracking-wider opacity-70">{t("Tints & shades", "হালকা থেকে গাঢ়")}</p>
          <div className="mt-2 grid grid-cols-9 gap-1">
            {shades.map((x) => <Swatch key={x} hex={x} onPick={setBase} small />)}
          </div>

          {harmonies.map((hm) => (
            <div key={hm.label} className="mt-4">
              <p className="text-xs font-medium uppercase tracking-wider opacity-70">{t.tr(hm, "label")}</p>
              <div className="mt-2 grid gap-1" style={{ gridTemplateColumns: `repeat(${hm.hues.length}, minmax(0, 1fr))` }}>
                {hm.hues.map((dh) => {
                  const x = toHex(hslToRgb([h + dh, s, l]));
                  return <Swatch key={dh} hex={x} onPick={setBase} />;
                })}
              </div>
            </div>
          ))}
        </GlassCard>

        {/* Contrast checker */}
        <GlassCard className="border-current/10 p-5 sm:p-6">
          <p className="font-display text-lg font-semibold">{t("Contrast checker", "কনট্রাস্ট চেকার")}</p>
          <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-end gap-2">
            <ColorField label={t("Text", "লেখা")} value={fg} onChange={setFg} />
            <button onClick={() => { setFg(bg); setBg(fg); }} aria-label={t("Swap colors", "রং অদলবদল")} className="mb-1 rounded-full border border-current/15 p-2.5 hover:bg-current/10"><ArrowLeftRight size={15} /></button>
            <ColorField label={t("Background", "ব্যাকগ্রাউন্ড")} value={bg} onChange={setBg} />
          </div>

          <div className="mt-5 rounded-2xl border border-current/10 p-5" style={{ background: bg, color: fg }}>
            <p className="font-display text-2xl font-bold">{t("Large heading text", "বড় শিরোনামের লেখা")}</p>
            <p className="mt-1 text-sm">{t("Normal body text looks like this. Can you read it comfortably?", "সাধারণ লেখা দেখতে এমন হবে। আরামে পড়া যাচ্ছে তো?")}</p>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-4xl font-bold tabular-nums">{t.num(r.toFixed(2))}<span className="text-xl opacity-70">:{t.num(1)}</span></p>
              <p className="text-xs opacity-70">{t("contrast ratio", "কনট্রাস্ট অনুপাত")}</p>
            </div>
            {r < 4.5 && (
              <button onClick={() => setFg(fixContrast(fgRgb, bgRgb))} className="flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[var(--color-ink)]" style={{ background: "var(--color-amber)" }}>
                <Wand2 size={13} /> {t("Fix text color (AA)", "লেখার রং ঠিক করুন (AA)")}
              </button>
            )}
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {checks.map((c) => {
              const pass = r >= c.need;
              return (
                <li key={c.label} className="flex items-center justify-between rounded-xl border border-current/10 px-3 py-2 text-xs">
                  <span className="opacity-80">{t.tr(c, "label")}</span>
                  <span className="rounded-full px-2 py-0.5 font-semibold text-white" style={{ background: pass ? "#16a34a" : "#dc2626" }}>{pass ? t("Pass", "পাস") : t("Fail", "ফেল")}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs opacity-65">{t("Large text = 24px, or 18.66px bold and up.", "বড় লেখা = ২৪px, বা ১৮.৬৬px বোল্ড ও তার বেশি।")}</p>
        </GlassCard>
      </div>
    </ToolPage>
  );
}
