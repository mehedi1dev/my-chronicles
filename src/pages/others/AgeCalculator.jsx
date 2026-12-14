import { useEffect, useState } from "react";
import { Cake, CalendarHeart, Moon, Sun } from "lucide-react";
import ToolPage from "../../components/ui/ToolPage";
import GlassCard from "../../components/ui/GlassCard";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { toBengaliDate } from "../../utils/bengaliDate";
import { toHijriDate, HIJRI_MONTHS_BN } from "../../utils/hijriDate";
import { useT } from "../../i18n";

const DAY = 86400000;
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (s) => {
  const [y, m, d] = (s || "").split("-").map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};
const WEEKDAYS = { en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], bn: ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"] };

// Calendar-correct difference: whole years, then months, then days
// (borrowing the real length of the previous month, so 31 Jan → 1 Mar works).
function diff(from, to) {
  let y = to.getFullYear() - from.getFullYear();
  let m = to.getMonth() - from.getMonth();
  let d = to.getDate() - from.getDate();
  if (d < 0) {
    m -= 1;
    d += new Date(to.getFullYear(), to.getMonth(), 0).getDate();
  }
  if (m < 0) {
    y -= 1;
    m += 12;
  }
  return { y, m, d };
}

// Next birthday on or after `today` (29 Feb birthdays fall on 28 Feb in common years).
function nextBirthday(dob, today) {
  const make = (year) => {
    const leapless = dob.getMonth() === 1 && dob.getDate() === 29 && new Date(year, 1, 29).getMonth() !== 1;
    return new Date(year, dob.getMonth(), leapless ? 28 : dob.getDate());
  };
  let next = make(today.getFullYear());
  if (next < today) next = make(today.getFullYear() + 1);
  return next;
}

function Stat({ value, label }) {
  return (
    <div className="rounded-2xl border border-current/10 p-4 text-center">
      <p className="font-display text-2xl font-bold tabular-nums">{value}</p>
      <p className="mt-0.5 text-xs opacity-70">{label}</p>
    </div>
  );
}

export default function AgeCalculator() {
  const t = useT();
  const [dob, setDob] = useLocalStorage("age-dob", "2000-01-01");
  const [on, setOn] = useState(""); // "age on" date — today, filled in after mount
  useEffect(() => setOn((v) => v || iso(new Date())), []);

  const birth = parse(dob);
  const target = parse(on);
  const valid = birth && target && birth <= target;
  const age = valid ? diff(birth, target) : null;
  const days = valid ? Math.round((target - birth) / DAY) : 0;
  const next = valid ? nextBirthday(birth, target) : null;
  const untilNext = next ? Math.round((next - target) / DAY) : 0;
  const turning = next ? next.getFullYear() - birth.getFullYear() : 0;
  const bn = birth ? toBengaliDate(birth) : null;
  const hj = birth ? toHijriDate(birth) : null;
  const n = (v) => t.num(v.toLocaleString("en-US"));

  return (
    <ToolPage
      name={t("Age Calculator", "বয়স ক্যালকুলেটর")}
      title={t("Age calculator", "বয়স ক্যালকুলেটর")}
      subtitle={t(
        "Your exact age in years, months and days, how long until your next birthday — and the date you were born in the Bangla and Hijri calendars.",
        "বছর, মাস আর দিনে আপনার সঠিক বয়স, পরের জন্মদিন আর কত দিন বাকি — আর বাংলা ও হিজরি ক্যালেন্ডারে আপনার জন্মতারিখ।"
      )}
      seoTitle={t("Age Calculator — Exact Age, Next Birthday, Bangla & Hijri Birth Date", "বয়স ক্যালকুলেটর — সঠিক বয়স, পরের জন্মদিন, বাংলা ও হিজরি জন্মতারিখ")}
      seoDescription={t(
        "Free age calculator: exact age in years, months and days, total days lived, next birthday countdown, and your date of birth in the Bangla (Bangladesh) and Hijri calendars.",
        "ফ্রি বয়স ক্যালকুলেটর: বছর, মাস ও দিনে সঠিক বয়স, মোট কত দিন, পরের জন্মদিনের কাউন্টডাউন, আর বাংলা ও হিজরি ক্যালেন্ডারে আপনার জন্মতারিখ।"
      )}
      width="max-w-4xl"
    >
      <GlassCard className="mx-auto grid max-w-2xl gap-4 border-current/10 p-5 sm:grid-cols-2 sm:p-6">
        <label className="block text-sm">
          <span className="font-medium">{t("Date of birth", "জন্মতারিখ")}</span>
          <input type="date" value={dob} max={on || undefined} onChange={(e) => setDob(e.target.value)} className="mt-1.5 w-full rounded-xl border border-current/15 bg-transparent px-3 py-2.5 outline-none focus:border-[var(--color-amber)]" />
        </label>
        <label className="block text-sm">
          <span className="font-medium">{t("Age on", "যে তারিখে বয়স")}</span>
          <input type="date" value={on} onChange={(e) => setOn(e.target.value)} className="mt-1.5 w-full rounded-xl border border-current/15 bg-transparent px-3 py-2.5 outline-none focus:border-[var(--color-amber)]" />
        </label>
      </GlassCard>

      {!valid ? (
        <p className="mt-8 text-center text-sm opacity-70">
          {on ? t("The birth date has to be on or before the other date.", "জন্মতারিখ অন্য তারিখের আগে বা একই দিনে হতে হবে।") : " "}
        </p>
      ) : (
        <>
          <div className="mt-8 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] opacity-70">{t("You are", "আপনার বয়স")}</p>
            <p className="mt-2 font-display text-4xl font-bold sm:text-6xl">
              {t.num(age.y)} <span className="text-xl opacity-70 sm:text-2xl">{t("years", "বছর")}</span>{" "}
              {t.num(age.m)} <span className="text-xl opacity-70 sm:text-2xl">{t("months", "মাস")}</span>{" "}
              {t.num(age.d)} <span className="text-xl opacity-70 sm:text-2xl">{t("days", "দিন")}</span>
            </p>
          </div>

          <div className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat value={n(age.y * 12 + age.m)} label={t("months", "মাস")} />
            <Stat value={n(Math.floor(days / 7))} label={t("weeks", "সপ্তাহ")} />
            <Stat value={n(days)} label={t("days", "দিন")} />
            <Stat value={n(days * 24)} label={t("hours", "ঘণ্টা")} />
          </div>

          <div className="mx-auto mt-5 grid max-w-3xl gap-4 md:grid-cols-2">
            <GlassCard className="flex items-center gap-4 border-current/10 p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--color-amber) 20%, transparent)" }}>
                <Cake size={22} style={{ color: "var(--tx-amber)" }} />
              </span>
              <div className="min-w-0">
                <p className="text-sm opacity-70">{t("Next birthday", "পরের জন্মদিন")}</p>
                <p className="font-display text-lg font-semibold">
                  {untilNext === 0
                    ? t(`Today! Happy ${turning}th 🎉`, `আজই! শুভ ${t.num(turning)}তম জন্মদিন 🎉`)
                    : t(`In ${untilNext} day${untilNext === 1 ? "" : "s"} — turning ${turning}`, `আর ${t.num(untilNext)} দিন — হবে ${t.num(turning)} বছর`)}
                </p>
                <p className="text-xs opacity-70">{WEEKDAYS[t.lang][next.getDay()]}, {next.toLocaleDateString(t.locale, { day: "numeric", month: "long", year: "numeric" })}</p>
              </div>
            </GlassCard>
            <GlassCard className="flex items-center gap-4 border-current/10 p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--color-teal) 20%, transparent)" }}>
                <CalendarHeart size={22} style={{ color: "var(--tx-teal)" }} />
              </span>
              <div className="min-w-0">
                <p className="text-sm opacity-70">{t("You were born on a", "আপনার জন্ম")}</p>
                <p className="font-display text-lg font-semibold">{WEEKDAYS[t.lang][birth.getDay()]}</p>
                <p className="text-xs opacity-70">{birth.toLocaleDateString(t.locale, { day: "numeric", month: "long", year: "numeric" })}</p>
              </div>
            </GlassCard>
            <GlassCard className="flex items-center gap-4 border-current/10 p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--color-coral) 20%, transparent)" }}>
                <Sun size={22} style={{ color: "var(--tx-coral)" }} />
              </span>
              <div className="min-w-0">
                <p className="text-sm opacity-70">{t("Bangla date of birth", "বাংলা জন্মতারিখ")}</p>
                <p className="font-display text-lg font-semibold">{bn.formatted} {t("", "বঙ্গাব্দ")}</p>
                <p className="text-xs opacity-70">{t(`${bn.day} ${bn.monthEn} ${bn.year} (Bangladesh calendar)`, "বাংলাদেশের সংশোধিত বাংলা বর্ষপঞ্জি অনুযায়ী")}</p>
              </div>
            </GlassCard>
            <GlassCard className="flex items-center gap-4 border-current/10 p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--color-violet) 20%, transparent)" }}>
                <Moon size={22} style={{ color: "var(--tx-violet)" }} />
              </span>
              <div className="min-w-0">
                <p className="text-sm opacity-70">{t("Hijri date of birth", "হিজরি জন্মতারিখ")}</p>
                <p className="font-display text-lg font-semibold">{t(hj.formatted, `${t.num(hj.day)} ${HIJRI_MONTHS_BN[hj.monthIndex]} ${t.num(hj.year)} হিজরি`)}</p>
                <p className="font-arabic text-sm opacity-70" dir="rtl" lang="ar">{hj.arabic}</p>
              </div>
            </GlassCard>
          </div>
          <p className="mt-5 text-center text-xs opacity-60">
            {t("Hijri dates follow the Umm al-Qura calendar and may differ by a day from local moon sighting.", "হিজরি তারিখ উম্মুল কুরা ক্যালেন্ডার অনুযায়ী — স্থানীয় চাঁদ দেখার সাথে এক দিন এদিক-ওদিক হতে পারে।")}
          </p>
        </>
      )}
    </ToolPage>
  );
}
