import { HeartPulse, Droplets, Flame } from "lucide-react";
import ToolPage from "../../components/ui/ToolPage";
import GlassCard from "../../components/ui/GlassCard";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { useT } from "../../i18n";

// WHO adult BMI categories, plus the lower Asian cut-offs (WHO expert
// consultation, 2004) that health guidance in Bangladesh often uses.
const BANDS = [
  { max: 18.5, label: "Underweight", labelBn: "কম ওজন", color: "#3b82f6" },
  { max: 25, asianMax: 23, label: "Healthy", labelBn: "স্বাস্থ্যকর", color: "#16a34a" },
  { max: 30, asianMax: 27.5, label: "Overweight", labelBn: "অতিরিক্ত ওজন", color: "#f59e0b" },
  { max: Infinity, label: "Obese", labelBn: "স্থূলতা", color: "#dc2626" },
];
const ACTIVITY = [
  { id: 1.2, label: "Little or no exercise", labelBn: "প্রায় ব্যায়াম নেই" },
  { id: 1.375, label: "Light (1–3 days/week)", labelBn: "হালকা (সপ্তাহে ১–৩ দিন)" },
  { id: 1.55, label: "Moderate (3–5 days/week)", labelBn: "মাঝারি (সপ্তাহে ৩–৫ দিন)" },
  { id: 1.725, label: "Active (6–7 days/week)", labelBn: "সক্রিয় (সপ্তাহে ৬–৭ দিন)" },
];

const DEFAULTS = { unit: "metric", cm: 170, kg: 65, ft: 5, inch: 7, lb: 143, age: 30, sex: "male", activity: 1.375, asian: true };

function band(bmi, asian) {
  return BANDS.find((b) => bmi < (asian && b.asianMax ? b.asianMax : b.max));
}

export default function BmiCalculator() {
  const t = useT();
  const [v, setV] = useLocalStorage("bmi-input", DEFAULTS);
  const set = (patch) => setV({ ...DEFAULTS, ...v, ...patch });
  const s = { ...DEFAULTS, ...v };

  const heightM = s.unit === "metric" ? s.cm / 100 : (s.ft * 12 + s.inch) * 0.0254;
  const weightKg = s.unit === "metric" ? s.kg : s.lb * 0.45359237;
  const ok = heightM > 0.5 && heightM < 2.6 && weightKg > 10 && weightKg < 400;
  const bmi = ok ? weightKg / (heightM * heightM) : 0;
  const cat = ok ? band(bmi, s.asian) : null;
  const healthyTop = s.asian ? 23 : 25;
  const minKg = 18.5 * heightM * heightM;
  const maxKg = healthyTop * heightM * heightM;
  // Mifflin–St Jeor resting energy, times activity.
  const bmr = 10 * weightKg + 6.25 * heightM * 100 - 5 * s.age + (s.sex === "male" ? 5 : -161);
  const kcal = Math.round((bmr * s.activity) / 10) * 10;
  const waterL = Math.round(weightKg * 0.033 * 10) / 10; // ~33 ml per kg

  const weight = (kg) => (s.unit === "metric" ? t(`${kg.toFixed(1)} kg`, `${t.num(kg.toFixed(1))} কেজি`) : t(`${(kg / 0.45359237).toFixed(0)} lb`, `${t.num((kg / 0.45359237).toFixed(0))} পাউন্ড`));
  // Position on the 15–40 scale bar.
  const pos = Math.min(100, Math.max(0, ((bmi - 15) / 25) * 100));

  const num = (key, label, min, max, step = 1) => (
    <label className="block text-sm">
      <span className="opacity-80">{label}</span>
      <input
        type="number" inputMode="decimal" min={min} max={max} step={step} value={s[key]}
        onChange={(e) => set({ [key]: Number(e.target.value) })}
        className="mt-1 w-full rounded-xl border border-current/15 bg-transparent px-3 py-2.5 outline-none focus:border-[var(--color-amber)]"
      />
    </label>
  );
  const pill = (active, onClick, children) => (
    <button onClick={onClick} aria-pressed={active} className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${active ? "bg-[var(--color-amber)] text-[var(--color-ink)]" : "opacity-75 hover:bg-current/10"}`}>
      {children}
    </button>
  );

  return (
    <ToolPage
      name={t("BMI & Health", "BMI ও স্বাস্থ্য")}
      title={t("BMI & health calculator", "BMI ও স্বাস্থ্য ক্যালকুলেটর")}
      subtitle={t(
        "Body mass index with your healthy weight range — with the Asian cut-offs used in Bangladesh — plus a daily water and calorie estimate.",
        "আপনার স্বাস্থ্যকর ওজনের সীমা সহ BMI — বাংলাদেশে ব্যবহৃত এশীয় মানদণ্ড সহ — সাথে প্রতিদিনের পানি আর ক্যালরির আনুমানিক হিসাব।"
      )}
      seoTitle={t("BMI Calculator — Healthy Weight, Water & Calorie Needs", "BMI ক্যালকুলেটর — স্বাস্থ্যকর ওজন, পানি ও ক্যালরি")}
      seoDescription={t(
        "Free BMI calculator in kg/cm or lb/ft with WHO and Asian categories, healthy weight range, daily water intake and calorie needs (Mifflin–St Jeor).",
        "ফ্রি BMI ক্যালকুলেটর — কেজি/সেমি বা পাউন্ড/ফুটে, WHO ও এশীয় মানদণ্ড, স্বাস্থ্যকর ওজনের সীমা, দৈনিক পানি ও ক্যালরির প্রয়োজন।"
      )}
      width="max-w-4xl"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <GlassCard className="space-y-4 border-current/10 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1 rounded-full border border-current/15 p-1">
              {pill(s.unit === "metric", () => set({ unit: "metric" }), t("kg · cm", "কেজি · সেমি"))}
              {pill(s.unit === "imperial", () => set({ unit: "imperial" }), t("lb · ft", "পাউন্ড · ফুট"))}
            </div>
            <div className="flex gap-1 rounded-full border border-current/15 p-1">
              {pill(s.sex === "male", () => set({ sex: "male" }), t("Male", "পুরুষ"))}
              {pill(s.sex === "female", () => set({ sex: "female" }), t("Female", "নারী"))}
            </div>
          </div>
          {s.unit === "metric" ? (
            <div className="grid grid-cols-2 gap-3">
              {num("cm", t("Height (cm)", "উচ্চতা (সেমি)"), 50, 250)}
              {num("kg", t("Weight (kg)", "ওজন (কেজি)"), 10, 400, 0.1)}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {num("ft", t("Feet", "ফুট"), 1, 8)}
              {num("inch", t("Inches", "ইঞ্চি"), 0, 11)}
              {num("lb", t("Weight (lb)", "ওজন (পাউন্ড)"), 20, 900)}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            {num("age", t("Age", "বয়স"), 15, 100)}
            <label className="block text-sm">
              <span className="opacity-80">{t("Activity", "শারীরিক পরিশ্রম")}</span>
              <select value={s.activity} onChange={(e) => set({ activity: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-current/15 bg-transparent px-3 py-2.5 outline-none focus:border-[var(--color-amber)]">
                {ACTIVITY.map((a) => <option key={a.id} value={a.id} className="bg-[var(--color-paper)] text-[var(--color-ink)]">{t.tr(a, "label")}</option>)}
              </select>
            </label>
          </div>
          <label className="flex cursor-pointer items-start gap-2 text-sm">
            <input type="checkbox" checked={s.asian} onChange={(e) => set({ asian: e.target.checked })} className="mt-1 accent-[var(--color-amber)]" />
            <span>
              {t("Use Asian BMI cut-offs", "এশীয় BMI মানদণ্ড ব্যবহার করুন")}
              <span className="block text-xs opacity-65">{t("Healthy up to 23 instead of 25 — risks rise at a lower BMI for South Asians.", "২৫ নয়, ২৩ পর্যন্ত স্বাস্থ্যকর — দক্ষিণ এশীয়দের ঝুঁকি কম BMI-তেই বাড়ে।")}</span>
            </span>
          </label>
        </GlassCard>

        <GlassCard className="flex flex-col items-center justify-center border-current/10 p-5 text-center sm:p-6">
          {ok ? (
            <>
              <HeartPulse size={22} style={{ color: cat.color }} />
              <p className="mt-2 font-display text-6xl font-bold tabular-nums">{t.num(bmi.toFixed(1))}</p>
              <p className="mt-1 rounded-full px-3 py-1 text-sm font-semibold text-white" style={{ background: cat.color }}>{t.tr(cat, "label")}</p>
              <div className="relative mt-6 h-3 w-full max-w-sm overflow-hidden rounded-full" style={{ background: `linear-gradient(90deg, #3b82f6 0 14%, #16a34a 14% ${s.asian ? 32 : 40}%, #f59e0b ${s.asian ? 32 : 40}% ${s.asian ? 50 : 60}%, #dc2626 ${s.asian ? 50 : 60}%)` }} aria-hidden="true" />
              <div className="relative h-4 w-full max-w-sm" aria-hidden="true">
                <span className="absolute top-0 h-0 w-0 -translate-x-1/2 border-x-[6px] border-b-[8px] border-x-transparent border-b-current" style={{ left: `${pos}%` }} />
              </div>
              <p className="mt-2 text-sm opacity-80">
                {t(`Healthy weight for your height: ${weight(minKg)} – ${weight(maxKg)}`, `আপনার উচ্চতায় স্বাস্থ্যকর ওজন: ${weight(minKg)} – ${weight(maxKg)}`)}
              </p>
            </>
          ) : (
            <p className="text-sm opacity-70">{t("Enter a realistic height and weight.", "সঠিক উচ্চতা ও ওজন দিন।")}</p>
          )}
        </GlassCard>
      </div>

      {ok && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <GlassCard className="flex items-center gap-4 border-current/10 p-5">
            <Droplets size={26} style={{ color: "var(--tx-teal)" }} className="shrink-0" />
            <div>
              <p className="font-display text-2xl font-bold">{t(`≈ ${waterL} L water`, `≈ ${t.num(waterL)} লিটার পানি`)}</p>
              <p className="text-xs opacity-70">{t(`About ${Math.round(waterL * 4)} glasses a day — more in hot weather or when active.`, `দিনে প্রায় ${t.num(Math.round(waterL * 4))} গ্লাস — গরমে বা পরিশ্রমে আরও বেশি।`)}</p>
            </div>
          </GlassCard>
          <GlassCard className="flex items-center gap-4 border-current/10 p-5">
            <Flame size={26} style={{ color: "var(--tx-coral)" }} className="shrink-0" />
            <div>
              <p className="font-display text-2xl font-bold">{t(`≈ ${kcal.toLocaleString("en-US")} kcal`, `≈ ${t.num(kcal.toLocaleString("en-US"))} ক্যালরি`)}</p>
              <p className="text-xs opacity-70">{t(`To keep your weight. Lose ~0.5 kg/week: about ${(kcal - 500).toLocaleString("en-US")} kcal.`, `ওজন ধরে রাখতে। সপ্তাহে ~০.৫ কেজি কমাতে: প্রায় ${t.num((kcal - 500).toLocaleString("en-US"))} ক্যালরি।`)}</p>
            </div>
          </GlassCard>
        </div>
      )}
      <p className="mt-5 text-center text-xs opacity-60">{t("Estimates for healthy adults — not medical advice.", "সুস্থ প্রাপ্তবয়স্কদের জন্য আনুমানিক হিসাব — চিকিৎসা পরামর্শ নয়।")}</p>
    </ToolPage>
  );
}
