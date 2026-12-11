import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MapPin, Moon, Sunrise, Sunset, Loader2, RefreshCw, Info, Hourglass, ChevronLeft, ChevronRight, Star } from "lucide-react";
import ToolPage from "../../components/ui/ToolPage";
import GlassCard from "../../components/ui/GlassCard";
import { toBengaliDate } from "../../utils/bengaliDate";
import { useT } from "../../i18n";

// Division headquarters — coordinates keep the calculation exact for each area.
const DIVISIONS = [
  { name: "Dhaka", nameBn: "ঢাকা", lat: 23.8103, lng: 90.4125 },
  { name: "Chattogram", nameBn: "চট্টগ্রাম", lat: 22.3569, lng: 91.7832 },
  { name: "Sylhet", nameBn: "সিলেট", lat: 24.8949, lng: 91.8687 },
  { name: "Rajshahi", nameBn: "রাজশাহী", lat: 24.3745, lng: 88.6042 },
  { name: "Khulna", nameBn: "খুলনা", lat: 22.8456, lng: 89.5403 },
  { name: "Barishal", nameBn: "বরিশাল", lat: 22.701, lng: 90.3535 },
  { name: "Rangpur", nameBn: "রংপুর", lat: 25.7439, lng: 89.2752 },
  { name: "Mymensingh", nameBn: "ময়মনসিংহ", lat: 24.7471, lng: 90.4203 },
];

// Aladhan calculation methods. Muslim World League is the international default.
const METHODS = [
  { id: 3, name: "Muslim World League", nameBn: "মুসলিম ওয়ার্ল্ড লীগ", short: "MWL (international)", shortBn: "MWL (আন্তর্জাতিক)" },
  { id: 1, name: "University of Islamic Sciences, Karachi", nameBn: "ইউনিভার্সিটি অব ইসলামিক সায়েন্সেস, করাচি", short: "Karachi (Bangladesh)", shortBn: "করাচি (বাংলাদেশ)" },
  { id: 4, name: "Umm al-Qura, Makkah", nameBn: "উম্মুল কুরা, মক্কা", short: "Umm al-Qura", shortBn: "উম্মুল কুরা" },
];

const MONTHS = Array.from({ length: 12 }, (_, i) => new Date(2000, i, 1).toLocaleDateString("en-US", { month: "short" }));
const MONTHS_BN = ["জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];
// Hijri months in Bangla, by Aladhan month number (1–12).
const HIJRI_BN = ["মহররম", "সফর", "রবিউল আউয়াল", "রবিউস সানি", "জমাদিউল আউয়াল", "জমাদিউস সানি", "রজব", "শাবান", "রমজান", "শাওয়াল", "জিলকদ", "জিলহজ"];
const MIN_YEAR = 2000;
const MAX_YEAR = 2100;

const clean = (t) => t.split(" ")[0]; // "05:19 (+06)" -> "05:19"
const pad = (n) => String(n).padStart(2, "0");
const dmy = (d) => `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;

function at(dateStr, time) {
  const [d, m, y] = dateStr.split("-").map(Number);
  const [hh, mm] = clean(time).split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm);
}

// Bangla: time of day as a word before the clock (e.g. "ভোর ৪:৫২", "সন্ধ্যা ৫:৪১").
const bnPeriod = (h) => (h < 4 ? "রাত" : h < 6 ? "ভোর" : h < 12 ? "সকাল" : h < 15 ? "দুপুর" : h < 18 ? "বিকাল" : h < 20 ? "সন্ধ্যা" : "রাত");
const to12h = (time, tr) => {
  const [h, m] = clean(time).split(":").map(Number);
  const clock = `${((h + 11) % 12) + 1}:${pad(m)}`;
  return tr?.lang === "bn" ? `${bnPeriod(h)} ${tr.num(clock)}` : `${clock} ${h < 12 ? "AM" : "PM"}`;
};

function countdown(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${pad(h)}:${pad(m)}:${pad(s % 60)}`;
}

function useTick() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

const cache = new Map(); // `${year}-${lat}-${method}` -> days[]

export default function RamadanTimetable() {
  const t = useT();
  const now = useTick();
  const [params, setParams] = useSearchParams();
  const requested = Number(params.get("year"));
  // ?year= is applied right after load (the pre-rendered HTML always shows the default year).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const year = mounted && requested >= MIN_YEAR && requested <= MAX_YEAR ? requested : now.getFullYear();
  const setYear = (y) => setParams(y === new Date().getFullYear() ? {} : { year: String(y) }, { replace: true });

  const [division, setDivision] = useState(DIVISIONS[0]);
  const [method, setMethod] = useState(METHODS[0]);
  const [month, setMonth] = useState(now.getMonth());
  const [days, setDays] = useState([]);
  const [status, setStatus] = useState("loading");
  const [reload, setReload] = useState(0);
  const tableTop = useRef(null);

  useEffect(() => {
    if (!mounted) return; // wait for ?year= so we fetch the right year once
    const key = `${year}-${division.lat}-${method.id}`;
    if (cache.has(key)) {
      setDays(cache.get(key));
      setStatus("ready");
      return;
    }
    let cancelled = false;
    setStatus("loading");
    fetch(`https://api.aladhan.com/v1/calendar/${year}?latitude=${division.lat}&longitude=${division.lng}&method=${method.id}&school=1`)
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        if (json.code !== 200) throw new Error("bad response");
        const list = Object.keys(json.data).sort((a, b) => a - b).flatMap((m) => json.data[m]);
        cache.set(key, list);
        setDays(list);
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => { cancelled = true; };
  }, [mounted, year, division, method, reload]);

  // Ramadan days in this Gregorian year (a year can touch two Ramadans near the edges).
  const ramadan = useMemo(() => days.filter((d) => d.date.hijri.month.number === 9), [days]);
  const ramadanMonths = useMemo(() => new Set(ramadan.map((d) => Number(d.date.gregorian.month.number) - 1)), [ramadan]);
  const monthDays = days.filter((d) => Number(d.date.gregorian.month.number) === month + 1);

  const todayKey = dmy(now);
  const today = days.find((d) => d.date.gregorian.date === todayKey);

  // Next sehri-end or iftar today/tomorrow for the live countdown.
  const next = useMemo(() => {
    if (!today) return null;
    const i = days.indexOf(today);
    for (const d of [today, days[i + 1]].filter(Boolean)) {
      const sehri = at(d.date.gregorian.date, d.timings.Fajr);
      const iftar = at(d.date.gregorian.date, d.timings.Maghrib);
      if (sehri > now) return { label: "Sehri ends in", labelBn: "সেহরির শেষ সময় বাকি", when: sehri };
      if (iftar > now) return { label: "Iftar in", labelBn: "ইফতারের বাকি", when: iftar };
    }
    return null;
  }, [today, days, now]);

  const fmt = (dateStr) => at(dateStr, "00:00").toLocaleDateString(t.locale, { day: "numeric", month: "short", year: "numeric" });
  const jumpToRamadan = () => {
    if (!ramadan.length) return;
    setMonth(Number(ramadan[0].date.gregorian.month.number) - 1);
    tableTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <ToolPage
      name={t("Sehri & Iftar", "সেহরি ও ইফতার")}
      title={t("Sehri & iftar timetable", "সেহরি ও ইফতারের সময়সূচি")}
      subtitle={t("Daily sehri and iftar times for every day of the year across Bangladesh, with Ramadan highlighted and a live countdown.", "সারা বাংলাদেশের জন্য বছরের প্রতিটি দিনের সেহরি ও ইফতারের সময় — রমজান আলাদা করে চিহ্নিত, সাথে লাইভ কাউন্টডাউন।")}
      seoTitle={t("Sehri & Iftar Time Bangladesh — Ramadan Timetable for Every Day of the Year", "সেহরি ও ইফতারের সময়সূচি — রমজানের ক্যালেন্ডার বাংলাদেশ")}
      seoDescription={t("Sehri and iftar times for every day of the year in Dhaka, Chattogram, Sylhet, Rajshahi, Khulna, Barishal, Rangpur and Mymensingh. Ramadan highlighted, Muslim World League or Karachi method.", "ঢাকা, চট্টগ্রাম, সিলেট, রাজশাহী, খুলনা, বরিশাল, রংপুর ও ময়মনসিংহে বছরের প্রতিদিনের সেহরি ও ইফতারের সময়। রমজানের সময়সূচি চিহ্নিত, মুসলিম ওয়ার্ল্ড লীগ বা করাচি পদ্ধতিতে হিসাব।")}
      width="max-w-6xl"
    >
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1 rounded-full border border-current/15 p-1">
          <button onClick={() => setYear(year - 1)} disabled={year <= MIN_YEAR} aria-label={t("Previous year", "আগের বছর")} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-current/10 disabled:opacity-25">
            <ChevronLeft size={16} />
          </button>
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label={t("Year", "বছর")} className="cursor-pointer bg-transparent px-1 font-mono text-sm font-semibold outline-none">
            {Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => MIN_YEAR + i).map((y) => (
              <option key={y} value={y} className="bg-[var(--color-paper)] text-[var(--color-ink)]">{t.num(y)}</option>
            ))}
          </select>
          <button onClick={() => setYear(year + 1)} disabled={year >= MAX_YEAR} aria-label={t("Next year", "পরের বছর")} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-current/10 disabled:opacity-25">
            <ChevronRight size={16} />
          </button>
        </div>

        <select
          value={method.id}
          onChange={(e) => setMethod(METHODS.find((m) => m.id === Number(e.target.value)))}
          aria-label={t("Calculation method", "হিসাবের পদ্ধতি")}
          className="rounded-full border border-current/15 bg-transparent px-3 py-2 text-xs font-medium outline-none"
        >
          {METHODS.map((m) => <option key={m.id} value={m.id} className="bg-[var(--color-paper)] text-[var(--color-ink)]">{t.tr(m, "short")}</option>)}
        </select>

        {/* Always rendered (hidden until the data arrives) so the row never reflows. */}
        <button onClick={jumpToRamadan} disabled={!ramadan.length} aria-hidden={!ramadan.length} tabIndex={ramadan.length ? 0 : -1} className={`${ramadan.length ? "" : "invisible"} flex items-center gap-1.5 rounded-full bg-[var(--color-teal)] px-3 py-2 text-xs font-semibold text-[var(--color-ink)]`}>
          <Moon size={12} /> {t("Jump to Ramadan", "রমজানে যান")}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {DIVISIONS.map((d) => (
          <button
            key={d.name}
            onClick={() => setDivision(d)}
            aria-pressed={d.name === division.name}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              d.name === division.name ? "border-transparent bg-[var(--color-amber)] text-[var(--color-ink)]" : "border-current/15 opacity-75 hover:bg-current/10"
            }`}
          >
            <MapPin size={11} /> {t.tr(d, "name")}
          </button>
        ))}
      </div>

      {status === "loading" && (
        <GlassCard className="mt-5 flex min-h-[70vh] items-start justify-center gap-2 border-current/10 p-10 text-sm opacity-70">
          <Loader2 size={16} className="animate-spin" /> {t(`Loading ${year} timetable…`, `${t.num(year)} সালের সময়সূচি লোড হচ্ছে…`)}
        </GlassCard>
      )}

      {status === "error" && (
        <GlassCard className="mt-5 flex flex-col items-center gap-3 border-current/10 p-10 text-center text-sm">
          <p className="opacity-70">{t("Couldn't load the timetable. Check your connection and try again.", "সময়সূচি লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।")}</p>
          <button onClick={() => setReload((r) => r + 1)} className="flex items-center gap-1.5 rounded-full border border-current/15 px-4 py-2 hover:bg-current/10">
            <RefreshCw size={13} /> {t("Retry", "আবার চেষ্টা করুন")}
          </button>
        </GlassCard>
      )}

      {status === "ready" && (
        <>
          {/* Summary cards */}
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <GlassCard className="border-current/10 p-5">
              <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wide opacity-55"><Sunrise size={12} /> {t("Today", "আজ")} · {t.tr(division, "name")}</p>
              {today ? (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <div><p className="text-xs opacity-60">{t("Sehri ends", "সেহরির শেষ সময়")}</p><p className="font-display text-xl font-bold">{to12h(today.timings.Fajr, t)}</p></div>
                  <div><p className="text-xs opacity-60">{t("Iftar", "ইফতার")}</p><p className="font-display text-xl font-bold">{to12h(today.timings.Maghrib, t)}</p></div>
                </div>
              ) : (
                <p className="mt-2 text-sm opacity-65">
                  {t(`Viewing ${year} — switch to ${now.getFullYear()} for today's times.`, `${t.num(year)} সাল দেখছেন — আজকের সময় দেখতে ${t.num(now.getFullYear())} সালে যান।`)}
                </p>
              )}
            </GlassCard>

            <GlassCard className="border-current/10 p-5">
              <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wide opacity-55"><Hourglass size={12} /> {next ? t.tr(next, "label") : t("Countdown", "কাউন্টডাউন")}</p>
              {next ? (
                <>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums">{t.num(countdown(next.when - now))}</p>
                  <p className="text-xs opacity-60">
                    {t(
                      `at ${next.when.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`,
                      to12h(`${next.when.getHours()}:${next.when.getMinutes()}`, t)
                    )}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm opacity-65">{t("Shown for the current year.", "শুধু চলতি বছরের জন্য দেখানো হয়।")}</p>
              )}
            </GlassCard>

            <GlassCard className="border-current/10 p-5" style={{ background: "color-mix(in srgb, var(--color-teal) 10%, transparent)" }}>
              <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wide opacity-55"><Moon size={12} /> {t(`Ramadan in ${year}`, `${t.num(year)} সালের রমজান`)}</p>
              {ramadan.length ? (
                <>
                  <p className="mt-2 font-display text-lg font-bold">{fmt(ramadan[0].date.gregorian.date)} – {fmt(ramadan.at(-1).date.gregorian.date)}</p>
                  <p className="text-xs opacity-60">
                    {t(
                      `${ramadan[0].date.hijri.year} AH · ${ramadan.length} days · expected, subject to moon sighting`,
                      `${t.num(ramadan[0].date.hijri.year)} হিজরি · ${t.num(ramadan.length)} দিন · সম্ভাব্য, চাঁদ দেখার ওপর নির্ভরশীল`
                    )}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm opacity-65">{t(`No Ramadan days fall in ${year}.`, `${t.num(year)} সালে রমজানের কোনো দিন পড়েনি।`)}</p>
              )}
            </GlassCard>
          </div>

          {/* Month tabs — months with Ramadan days get a moon */}
          <div ref={tableTop} className="no-scrollbar mt-6 flex gap-1 overflow-x-auto rounded-2xl border border-current/15 p-1 scroll-mt-24">
            {MONTHS.map((m, i) => (
              <button
                key={m}
                onClick={() => setMonth(i)}
                aria-pressed={month === i}
                className={`flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-medium ${month === i ? "bg-[var(--color-amber)] text-[var(--color-ink)]" : "opacity-70 hover:bg-current/10"}`}
              >
                {t(m, MONTHS_BN[i])}
                {ramadanMonths.has(i) && <Moon size={10} style={month === i ? undefined : { color: "var(--tx-teal)" }} />}
              </button>
            ))}
          </div>

          <GlassCard className="mt-3 overflow-hidden border-current/10">
            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-0 text-xs sm:text-sm">
                <thead className="text-left text-[10px] uppercase tracking-wide sm:text-xs">
                  <tr>
                    {/* English date stays pinned while the table scrolls sideways */}
                    <th className="sticky left-0 z-10 bg-[var(--color-paper-soft)] px-2 py-3 font-medium dark:bg-[var(--color-ink-soft)] sm:px-4"><span className="opacity-60">{t("Date", "তারিখ")}</span></th>
                    <th className="bg-current/5 px-2 py-3 font-medium opacity-60 sm:px-4">{t("Bangla", "বাংলা")}</th>
                    <th className="bg-current/5 px-2 py-3 font-medium opacity-60 sm:px-4">{t("Hijri", "হিজরি")}</th>
                    <th className="bg-current/5 px-2 py-3 font-medium opacity-60 sm:px-4"><span className="flex items-center gap-1"><Sunrise size={12} /> {t("Sehri", "সেহরি")}<span className="hidden sm:inline">&nbsp;{t("ends", "শেষ")}</span></span></th>
                    <th className="bg-current/5 px-2 py-3 font-medium opacity-60 sm:px-4"><span className="flex items-center gap-1"><Sunset size={12} /> {t("Iftar", "ইফতার")}</span></th>
                  </tr>
                </thead>
                <tbody>
                  {monthDays.map((d) => {
                    const isRamadan = d.date.hijri.month.number === 9;
                    const isToday = d.date.gregorian.date === todayKey;
                    const date = at(d.date.gregorian.date, "00:00");
                    const tint = isToday
                      ? "color-mix(in srgb, var(--color-amber) 22%, transparent)"
                      : isRamadan
                        ? "color-mix(in srgb, var(--color-teal) 14%, transparent)"
                        : null;
                    const rowBg = tint ? { background: tint } : undefined;
                    // the sticky cell needs an opaque base under the row tint
                    const stickyBg = { background: tint ? `linear-gradient(${tint}, ${tint}), var(--sticky-base)` : "var(--sticky-base)" };
                    const cell = "whitespace-nowrap border-t border-current/10 px-2 py-2 sm:px-4 sm:py-2.5";
                    return (
                      <tr key={d.date.gregorian.date} className={isToday ? "font-semibold" : ""}>
                        <td className={`sticky left-0 z-10 ${cell} [--sticky-base:var(--color-paper)] dark:[--sticky-base:var(--color-ink)]`} style={stickyBg}>
                          <span className="sm:hidden">{date.toLocaleDateString(t.locale, { weekday: "short", day: "numeric" })}</span>
                          <span className="hidden sm:inline">{date.toLocaleDateString(t.locale, { weekday: "short", day: "numeric", month: "short" })}</span>
                        </td>
                        <td className={`${cell} opacity-80`} style={rowBg}>{toBengaliDate(date).short}</td>
                        <td className={cell} style={rowBg}>
                          {isRamadan ? (
                            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold" style={{ background: "var(--color-teal)", color: "var(--color-ink)" }}>
                              <Star size={10} fill="currentColor" /> {t("Roza", "রোজা")} {t.num(Number(d.date.hijri.day))}
                            </span>
                          ) : (
                            <span className="opacity-60">{t.num(Number(d.date.hijri.day))} {t(d.date.hijri.month.en, HIJRI_BN[d.date.hijri.month.number - 1])}</span>
                          )}
                        </td>
                        <td className={`${cell} tabular-nums`} style={rowBg}>{to12h(d.timings.Fajr, t)}</td>
                        <td className={`${cell} tabular-nums`} style={rowBg}>{to12h(d.timings.Maghrib, t)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </GlassCard>

          <p className="mt-4 flex items-start gap-2 text-xs opacity-60">
            <Info size={13} className="mt-0.5 shrink-0" />
            {t.lang === "bn" ? (
              <span>
                Aladhan API-এর মাধ্যমে {method.nameBn} পদ্ধতিতে (হানাফি) বাংলাদেশ সময় অনুযায়ী হিসাব করা। ফজরের ওয়াক্ত শুরু হলেই সেহরির সময় শেষ —
                অনেকে সতর্কতার জন্য কয়েক মিনিট আগেই খাওয়া শেষ করেন। রমজানের তারিখ জ্যোতির্বিজ্ঞানভিত্তিক হিজরি ক্যালেন্ডার অনুযায়ী; বাংলাদেশে
                স্থানীয়ভাবে চাঁদ দেখার কারণে প্রায়ই এক দিন পরে শুরু হয়। সঠিক সময়ের জন্য স্থানীয় মসজিদ বা ইসলামিক ফাউন্ডেশনের সময়সূচি অনুসরণ করুন।
              </span>
            ) : (
              <span>
                Calculated with the {method.name} method (Hanafi) via the Aladhan API, in Bangladesh time. Sehri ends when Fajr begins —
                many people stop a few minutes earlier for safety. Ramadan dates follow the astronomical Hijri calendar; in Bangladesh it
                often starts a day later after the local moon sighting. Follow your local mosque or the Islamic Foundation for exact times.
              </span>
            )}
          </p>
        </>
      )}
    </ToolPage>
  );
}
