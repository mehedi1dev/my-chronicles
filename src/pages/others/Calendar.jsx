import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays, Hourglass, Moon, MapPin, PartyPopper, Info, ChevronLeft, ChevronRight,
  ExternalLink, Briefcase, FilePenLine, Clock4, ArrowLeftRight, FileDown, Crosshair, Sun,
} from "lucide-react";
import SEO from "../../components/ui/SEO";
import Doodles from "../../components/ui/Doodles";
import GlassCard from "../../components/ui/GlassCard";
import BackToOthers from "../../components/ui/BackToOthers";
import Modal from "../../components/ui/Modal";
import { useNow } from "../../hooks/useNow";
import { useT } from "../../i18n";
import {
  holidaysByDate, workdaysByDate, nextHoliday, yearStats, yearInfo, hasList,
  holidayYears, firstYear, lastDeclaredYear, parseISO, toISO, isWeekend, daysBetween,
} from "../../data/holidays";
import { toBengaliDate, fromBengaliDate, toBengaliNumeral, BENGALI_MONTHS, BENGALI_MONTHS_EN, bengaliMonthLength } from "../../utils/bengaliDate";
import { toHijriDate, fromHijriDate, toArabicNumeral, HIJRI_MONTHS_EN, HIJRI_MONTHS_AR, HIJRI_MONTHS_BN } from "../../utils/hijriDate";

const WEEKDAYS = { en: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"], bn: ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"] };

const RED = "#dc2626"; // every nationwide government holiday
const REGIONAL = "#6f61c9"; // holidays that only apply to some districts
const TODAY_RING = "ring-[var(--color-teal)]";
const FOCUS_RING = "ring-[var(--color-amber)]";

const MIN_YEAR = 1971;
const MAX_YEAR = 2100;
const ALL_YEARS = Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => MIN_YEAR + i);

const isRegionalOnly = (holidays) => holidays.every((h) => h.region);

// Small language helpers built on the translator.
function useCal() {
  const t = useT();
  return useMemo(() => {
    const L = t.locale;
    return {
      t,
      monthName: (m) => new Date(2000, m, 1).toLocaleDateString(L, { month: "long" }),
      fmtLong: (d) => d.toLocaleDateString(L, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      fmtShort: (d) => d.toLocaleDateString(L, { weekday: "short", day: "numeric", month: "short", year: "numeric" }),
      fmtDay: (d) => d.toLocaleDateString(L, { day: "numeric", month: "short" }),
      relative: (days) => {
        if (days === 0) return t("Today", "আজ");
        if (days === 1) return t("Tomorrow", "আগামীকাল");
        if (days === -1) return t("Yesterday", "গতকাল");
        if (days > 0) return t(`In ${days} days`, `${t.num(days)} দিন পর`);
        return t(`${-days} days ago`, `${t.num(-days)} দিন আগে`);
      },
      typeLabel: (h) =>
        h.region ? t("Regional holiday", "আঞ্চলিক ছুটি") : h.type === "general" ? t("General holiday", "সাধারণ ছুটি") : t("Holiday by executive order", "নির্বাহী আদেশে ছুটি"),
      holidayName: (h) => (t.lang === "bn" && h.nameBn ? h.nameBn : h.name),
      holidayAlt: (h) => (t.lang === "bn" ? h.name : h.nameBn),
      hijriMonth: (i) => (t.lang === "bn" ? HIJRI_MONTHS_BN[i] : HIJRI_MONTHS_EN[i]),
      bnMonth: (i) => (t.lang === "bn" ? BENGALI_MONTHS[i] : BENGALI_MONTHS_EN[i]),
    };
  }, [t]);
}

function DayTooltip({ iso, holidays, workday, today, col }) {
  const c = useCal();
  const { t } = c;
  const date = parseISO(iso);
  const days = today ? daysBetween(today, date) : null;
  const align = col <= 1 ? "left-0" : col >= 5 ? "right-0" : "left-1/2 -translate-x-1/2";
  const regionalOnly = holidays && isRegionalOnly(holidays);

  let footer;
  if (workday) footer = t("Offices are open on this weekend day.", "এই সাপ্তাহিক ছুটির দিনে অফিস খোলা।");
  else if (regionalOnly) footer = t("A normal working day everywhere else in the country.", "দেশের বাকি সব জায়গায় স্বাভাবিক কর্মদিবস।");
  else if (date.getDay() === 5 || date.getDay() === 6)
    footer = t(
      `Falls on a ${date.toLocaleDateString("en-US", { weekday: "long" })} — already a weekend, no extra day off.`,
      `${date.toLocaleDateString("bn-BD", { weekday: "long" })} পড়েছে — এমনিতেই সাপ্তাহিক ছুটি, বাড়তি ছুটি নেই।`
    );
  else footer = t("A weekday — you get this day off.", "কর্মদিবসে পড়েছে — এই দিন ছুটি পাবেন।");

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.15 }}
      role="tooltip"
      className={`pointer-events-none absolute bottom-full z-30 mb-2 w-64 rounded-xl border border-current/10 bg-[var(--color-paper)] p-3 text-left shadow-2xl dark:bg-[var(--color-ink-soft)] ${align}`}
    >
      <p className="font-mono text-[10px] uppercase tracking-wide opacity-55">{c.fmtShort(date)}</p>
      {workday && (
        <>
          <p className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold leading-snug">
            <Briefcase size={13} className="mt-0.5 shrink-0" /> {t("Working day", "কর্মদিবস")}
          </p>
          <p className="mt-0.5 text-xs opacity-65">{t.tr(workday, "note")}</p>
        </>
      )}
      {holidays && (
        <ul className="mt-1.5 space-y-2">
          {holidays.map((h) => (
            <li key={h.name}>
              <p className="text-sm font-semibold leading-snug">{c.holidayName(h)}</p>
              {c.holidayAlt(h) && <p className="text-xs opacity-60">{c.holidayAlt(h)}</p>}
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="rounded-full px-1.5 py-0.5 font-medium" style={{ background: `color-mix(in srgb, ${h.region ? REGIONAL : RED} 18%, transparent)` }}>
                  {c.typeLabel(h)}
                </span>
                {h.moon && <span className="flex items-center gap-1 opacity-60"><Moon size={10} /> {t("Moon sighting", "চাঁদ দেখা সাপেক্ষে")}</span>}
              </p>
              {h.region && <p className="mt-1 flex items-center gap-1 text-[11px] opacity-60"><MapPin size={10} /> {t.tr(h, "region")}</p>}
              {h.change && <p className="mt-1 flex items-start gap-1 text-[11px] opacity-60"><FilePenLine size={10} className="mt-0.5 shrink-0" /> {t.tr(h, "change")}</p>}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 border-t border-dashed border-current/15 pt-2 text-[11px] opacity-70">
        {footer}
        {days !== null && <span className="mt-0.5 block font-semibold" style={{ color: "var(--tx-amber)" }}>{c.relative(days)}</span>}
      </p>
    </motion.div>
  );
}

// "Poush–Magh 1433 · Rajab–Sha'ban 1448" style header line for a month.
function monthSpans(year, month, c, showBn, showHijri) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const out = [];
  if (showBn) {
    const a = toBengaliDate(first), b = toBengaliDate(last);
    const yr = c.t.lang === "bn" ? toBengaliNumeral(b.year) : b.year;
    out.push(`${c.bnMonth(a.monthIndex)}${a.monthIndex !== b.monthIndex ? `–${c.bnMonth(b.monthIndex)}` : ""} ${yr}`);
  }
  if (showHijri) {
    const a = toHijriDate(first), b = toHijriDate(last);
    const yr = c.t.lang === "bn" ? c.t.num(b.year) : b.year;
    out.push(`${c.hijriMonth(a.monthIndex)}${a.monthIndex !== b.monthIndex ? `–${c.hijriMonth(b.monthIndex)}` : ""} ${yr}`);
  }
  return out;
}

function MonthCard({ year, month, today, active, setActive, opts, focusISO }) {
  const c = useCal();
  const { t } = c;
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(first.getDay()).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const todayISO = today ? toISO(today) : null;
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const count = opts.holidays ? Object.keys(holidaysByDate).filter((d) => d.startsWith(prefix) && !isRegionalOnly(holidaysByDate[d])).length : 0;
  const extra = opts.bangla || opts.hijri;
  const spans = monthSpans(year, month, c, opts.bangla, opts.hijri);

  return (
    <GlassCard id={`cal-month-${month}`} className="scroll-mt-28 border-current/10 p-4">
      <div className="mb-3">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-display font-semibold">{c.monthName(month)}</p>
          {count > 0 && (
            <p className="font-mono text-[10px] font-semibold" style={{ color: RED }}>
              {t(`${count} holiday${count > 1 ? "s" : ""}`, `${t.num(count)}টি ছুটি`)}
            </p>
          )}
        </div>
        {spans.map((s, i) => (
          <p key={i} className="text-[10px] opacity-55" style={{ color: i === 0 && opts.bangla ? "var(--tx-teal)" : "var(--tx-violet)" }}>{s}</p>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS[t.lang].map((w, i) => (
          <span key={w} className={`pb-1 text-[10px] font-medium ${t.lang === "en" ? "uppercase" : ""} ${i >= 5 ? "opacity-75" : "opacity-40"}`}>{w}</span>
        ))}
        {cells.map((day, i) => {
          if (!day) return <span key={`blank-${i}`} />;
          const date = new Date(year, month, day);
          const iso = toISO(date);
          const holidays = opts.holidays ? holidaysByDate[iso] : undefined;
          const workday = opts.holidays ? workdaysByDate[iso] : undefined;
          const weekend = isWeekend(date);
          const isToday = iso === todayISO;
          const isFocus = iso === focusISO;
          const col = i % 7;

          let style;
          if (holidays) style = isRegionalOnly(holidays) ? { background: REGIONAL, color: "#fff" } : { background: RED, color: "#fff" };

          const inner = (
            <>
              <span className="leading-none">{t.num(day)}</span>
              {opts.bangla && <span className="mt-0.5 text-[8px] leading-none opacity-75">{toBengaliNumeral(toBengaliDate(date).day)}</span>}
              {opts.hijri && <span className="mt-0.5 text-[8px] leading-none opacity-75">{toArabicNumeral(toHijriDate(date).day)}</span>}
            </>
          );
          const ring = isFocus ? `ring-2 ${FOCUS_RING} font-bold` : isToday ? `ring-2 ${TODAY_RING} font-bold` : "";
          const base = `flex w-full flex-col items-center justify-center rounded-md text-xs ${extra ? "min-h-[2.6rem] py-1" : "aspect-square"} ${ring}`;

          if (!holidays && !workday) {
            return (
              <span key={iso} className={`${base} ${weekend ? "bg-current/[0.07] opacity-75" : ""}`}>{inner}</span>
            );
          }
          return (
            <span key={iso} className={`relative ${active === iso ? "z-20" : ""}`}>
              <button
                type="button"
                aria-label={`${c.fmtLong(date)}: ${holidays ? holidays.map((h) => c.holidayName(h)).join(", ") : t("working day", "কর্মদিবস")}`}
                onMouseEnter={() => setActive(iso)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(iso)}
                onBlur={() => setActive(null)}
                onClick={() => setActive((cur) => (cur === iso ? null : iso))}
                className={`${base} cursor-help font-semibold transition-transform hover:scale-110 ${workday && !holidays ? "border border-dashed border-current/40" : ""}`}
                style={style}
              >
                {inner}
              </button>
              <AnimatePresence>
                {active === iso && <DayTooltip iso={iso} holidays={holidays} workday={workday} today={today} col={col} />}
              </AnimatePresence>
            </span>
          );
        })}
      </div>
    </GlassCard>
  );
}

function YearPicker({ year, setYear }) {
  const { t } = useCal();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1 rounded-full border border-current/15 p-1">
        <button onClick={() => setYear(year - 1)} disabled={year <= MIN_YEAR} aria-label={t("Previous year", "আগের বছর")} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-current/10 disabled:opacity-25">
          <ChevronLeft size={16} />
        </button>
        <select value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label={t("Select year", "বছর বাছাই করুন")} className="cursor-pointer rounded-full bg-transparent px-2 py-1 font-mono text-sm font-semibold outline-none">
          {ALL_YEARS.map((y) => (
            <option key={y} value={y} className="bg-[var(--color-paper)] text-[var(--color-ink)]">{t.num(y)}{hasList(y) ? " ●" : ""}</option>
          ))}
        </select>
        <button onClick={() => setYear(year + 1)} disabled={year >= MAX_YEAR} aria-label={t("Next year", "পরের বছর")} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-current/10 disabled:opacity-25">
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="flex gap-1" aria-label={t("Years with holiday lists", "যে বছরগুলোর ছুটির তালিকা আছে")}>
        {holidayYears.map((y) => (
          <button
            key={y}
            onClick={() => setYear(y)}
            aria-pressed={y === year}
            className={`rounded-full border px-3 py-1.5 font-mono text-xs font-medium transition-colors ${y === year ? "border-transparent text-white" : "border-current/15 opacity-75 hover:bg-current/10"}`}
            style={y === year ? { background: RED } : undefined}
          >
            {t.num(y)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Check({ checked, onChange, children, color }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-full border border-current/15 px-3 py-1.5 text-xs font-medium hover:bg-current/5">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-3.5 w-3.5" style={{ accentColor: color }} />
      {children}
    </label>
  );
}

// ---------- date converter ----------
function DateConverter({ open, onClose, initial, onGo }) {
  const c = useCal();
  const { t } = c;
  const [from, setFrom] = useState("en");
  const [enVal, setEnVal] = useState("");
  const [bn, setBn] = useState({ d: 1, m: 0, y: 1433 });
  const [hj, setHj] = useState({ d: 1, m: 0, y: 1448 });

  // Seed all three inputs from the starting date whenever the modal opens.
  useEffect(() => {
    if (!open || !initial) return;
    setEnVal(toISO(initial));
    const b = toBengaliDate(initial);
    setBn({ d: b.day, m: b.monthIndex, y: b.year });
    const h = toHijriDate(initial);
    setHj({ d: h.day, m: h.monthIndex, y: h.year });
    // seed only when the dialog opens, not on every clock tick
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const date = useMemo(() => {
    if (from === "en") return enVal ? parseISO(enVal) : null;
    if (from === "bn") return bn.d >= 1 && bn.d <= bengaliMonthLength(bn.y, bn.m) ? fromBengaliDate(bn.y, bn.m, bn.d) : null;
    return hj.d >= 1 && hj.d <= 30 ? fromHijriDate(hj.y, hj.m, hj.d) : null;
  }, [from, enVal, bn, hj]);

  const b = date && toBengaliDate(date);
  const h = date && toHijriDate(date);
  const holidays = date && holidaysByDate[toISO(date)];
  const inputCls = "w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--color-amber)]";

  return (
    <Modal open={open} onClose={onClose} wide>
      <p className="flex items-center gap-2 pr-10 font-display text-2xl font-bold">
        <ArrowLeftRight size={20} style={{ color: "var(--tx-amber)" }} /> {t("Date converter", "তারিখ রূপান্তর")}
      </p>
      <p className="mt-1 text-sm opacity-65">{t("Convert between English, Bangla and Hijri dates.", "ইংরেজি, বাংলা ও হিজরি তারিখের মধ্যে রূপান্তর করুন।")}</p>

      <div className="mt-4 grid grid-cols-3 gap-1 rounded-full border border-current/15 p-1">
        {[["en", t("English", "ইংরেজি")], ["bn", t("Bangla", "বাংলা")], ["hijri", t("Hijri", "হিজরি")]].map(([id, label]) => (
          <button key={id} onClick={() => setFrom(id)} aria-pressed={from === id} className={`rounded-full py-1.5 text-xs font-semibold ${from === id ? "bg-[var(--color-amber)] text-[var(--color-ink)]" : "opacity-70 hover:bg-current/10"}`}>
            {t.lang === "bn" ? `${label} থেকে` : `From ${label}`}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {from === "en" && <input type="date" value={enVal} onChange={(e) => setEnVal(e.target.value)} className={inputCls} aria-label={t("English date", "ইংরেজি তারিখ")} />}
        {from === "bn" && (
          <div className="grid grid-cols-[80px_1fr_100px] gap-2">
            <input type="number" min="1" max="31" value={bn.d} onChange={(e) => setBn({ ...bn, d: Number(e.target.value) })} className={inputCls} aria-label={t("Day", "দিন")} />
            <select value={bn.m} onChange={(e) => setBn({ ...bn, m: Number(e.target.value) })} className={inputCls} aria-label={t("Bangla month", "বাংলা মাস")}>
              {BENGALI_MONTHS.map((m, i) => <option key={m} value={i} className="bg-[var(--color-paper)] text-[var(--color-ink)]">{m} ({BENGALI_MONTHS_EN[i]})</option>)}
            </select>
            <input type="number" min="1300" max="1600" value={bn.y} onChange={(e) => setBn({ ...bn, y: Number(e.target.value) })} className={inputCls} aria-label={t("Bangla year", "বঙ্গাব্দ")} />
          </div>
        )}
        {from === "hijri" && (
          <div className="grid grid-cols-[80px_1fr_100px] gap-2">
            <input type="number" min="1" max="30" value={hj.d} onChange={(e) => setHj({ ...hj, d: Number(e.target.value) })} className={inputCls} aria-label={t("Day", "দিন")} />
            <select value={hj.m} onChange={(e) => setHj({ ...hj, m: Number(e.target.value) })} className={inputCls} aria-label={t("Hijri month", "হিজরি মাস")}>
              {HIJRI_MONTHS_EN.map((m, i) => <option key={m} value={i} className="bg-[var(--color-paper)] text-[var(--color-ink)]">{c.hijriMonth(i)} · {HIJRI_MONTHS_AR[i]}</option>)}
            </select>
            <input type="number" min="1300" max="1600" value={hj.y} onChange={(e) => setHj({ ...hj, y: Number(e.target.value) })} className={inputCls} aria-label={t("Hijri year", "হিজরি সন")} />
          </div>
        )}
      </div>

      {date ? (
        <div className="mt-5 space-y-2">
          <p className="text-center font-display text-lg font-semibold">{c.fmtLong(date)}</p>
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-2xl bg-current/5 p-3 text-center">
              <p className="font-mono text-[10px] uppercase tracking-wider opacity-55">{t("English", "ইংরেজি")}</p>
              <p className="mt-1 font-semibold">{date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
            </div>
            <div className="rounded-2xl p-3 text-center" style={{ background: "color-mix(in srgb, var(--color-teal) 12%, transparent)" }}>
              <p className="font-mono text-[10px] uppercase tracking-wider opacity-55">{t("Bangla", "বাংলা")}</p>
              <p className="mt-1 font-semibold">{b.formatted}</p>
              <p className="text-[11px] opacity-60">{b.day} {BENGALI_MONTHS_EN[b.monthIndex]} {b.year}</p>
            </div>
            <div className="rounded-2xl p-3 text-center" style={{ background: "color-mix(in srgb, var(--color-violet) 12%, transparent)" }}>
              <p className="font-mono text-[10px] uppercase tracking-wider opacity-55">{t("Hijri", "হিজরি")}</p>
              <p className="mt-1 font-arabic text-[17px] font-bold" dir="rtl" lang="ar">{h.arabic}</p>
              <p className="text-[11px] opacity-60">{t(h.formatted, `${t.num(h.day)} ${HIJRI_MONTHS_BN[h.monthIndex]} ${t.num(h.year)} হিজরি`)}</p>
            </div>
          </div>
          {holidays && (
            <p className="rounded-xl px-3 py-2 text-center text-sm font-medium text-white" style={{ background: RED }}>
              {holidays.map((x) => c.holidayName(x)).join(" · ")}
            </p>
          )}
          <button
            onClick={() => onGo(date)}
            className="mx-auto mt-2 flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-black"
            style={{ background: "#f5c518" }}
          >
            <Crosshair size={15} /> {t("Show in calendar", "ক্যালেন্ডারে দেখুন")}
          </button>
        </div>
      ) : (
        <p className="mt-5 text-center text-sm opacity-60">{t("That date doesn't exist — check the day and month.", "এই তারিখটি নেই — দিন ও মাস আবার দেখুন।")}</p>
      )}
      <p className="mt-4 text-center text-[11px] opacity-50">
        {t(
          "Bangla dates follow Bangladesh's revised calendar. Hijri dates use the Umm al-Qura calendar — Bangladesh's moon sighting can differ by a day.",
          "বাংলা তারিখ বাংলাদেশের সংশোধিত বঙ্গাব্দ অনুযায়ী। হিজরি তারিখ উম্মুল কুরা ক্যালেন্ডার অনুযায়ী — বাংলাদেশে চাঁদ দেখা অনুযায়ী এক দিন এদিক-ওদিক হতে পারে।"
        )}
      </p>
    </Modal>
  );
}

// ---------- PDF export (print-to-PDF) ----------
function PrintCalendar({ year, opts }) {
  const c = useCal();
  const { t } = c;
  const entry = yearInfo(year);
  const dark = opts.theme === "dark";
  const col = { bg: dark ? "#0b0f19" : "#ffffff", fg: dark ? "#f7f5f0" : "#11172a", muted: dark ? "#9aa3b8" : "#6b7280", line: dark ? "#232a40" : "#e5e7eb", weekend: dark ? "#161d33" : "#f3f4f6" };

  return (
    <div id="print-calendar" style={{ background: col.bg, color: col.fg }}>
      <div className="print-page" style={{ background: col.bg }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: `2px solid ${RED}`, paddingBottom: 6, marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{t("Calendar", "ক্যালেন্ডার")} {t.num(year)}</div>
            <div style={{ fontSize: 10, color: col.muted }}>
              {[t("English", "ইংরেজি"), opts.bangla && t("Bangla (Bangabda)", "বাংলা (বঙ্গাব্দ)"), opts.hijri && t("Hijri", "হিজরি")].filter(Boolean).join(" · ")}
              {opts.holidays && entry && ` · ${t("Bangladesh government holidays", "বাংলাদেশ সরকারি ছুটি")}`}
            </div>
          </div>
          <div style={{ fontSize: 9, color: col.muted }}>meetmehedi.com/extras/calendar</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
          {Array.from({ length: 12 }, (_, m) => {
            const first = new Date(year, m, 1);
            const n = new Date(year, m + 1, 0).getDate();
            const cells = [...Array(first.getDay()).fill(null), ...Array.from({ length: n }, (_, i) => i + 1)];
            const spans = monthSpans(year, m, c, opts.bangla, opts.hijri);
            return (
              <div key={m} style={{ border: `1px solid ${col.line}`, borderRadius: 6, padding: 6 }}>
                <div style={{ fontWeight: 700, fontSize: 11 }}>{c.monthName(m)}</div>
                {spans.map((s, i) => <div key={i} style={{ fontSize: 7, color: col.muted }}>{s}</div>)}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1, marginTop: 3, textAlign: "center" }}>
                  {WEEKDAYS[t.lang].map((w) => <div key={w} style={{ fontSize: 6.5, color: col.muted }}>{w}</div>)}
                  {cells.map((d, i) => {
                    if (!d) return <div key={`b${i}`} />;
                    const date = new Date(year, m, d);
                    const hol = opts.holidays && holidaysByDate[toISO(date)];
                    const reg = hol && isRegionalOnly(hol);
                    return (
                      <div key={d} style={{ fontSize: 8, lineHeight: 1.15, padding: "1px 0", borderRadius: 3, background: hol ? (reg ? "#8b7fd6" : RED) : isWeekend(date) ? col.weekend : "transparent", color: hol ? "#fff" : col.fg }}>
                        <div style={{ fontWeight: 600 }}>{t.num(d)}</div>
                        {opts.bangla && <div style={{ fontSize: 5.5, opacity: 0.8 }}>{toBengaliNumeral(toBengaliDate(date).day)}</div>}
                        {opts.hijri && <div style={{ fontSize: 5.5, opacity: 0.8 }}>{toArabicNumeral(toHijriDate(date).day)}</div>}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {opts.holidays && entry && (
        <div className="print-page" style={{ background: col.bg }}>
          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{t(`Bangladesh government holidays ${year}`, `বাংলাদেশ সরকারি ছুটি ${t.num(year)}`)}</div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 9 }}>
            <tbody>
              {entry.holidays.map((h) => {
                const d = parseISO(h.date);
                return (
                  <tr key={`${h.date}-${h.name}`} style={{ borderBottom: `1px solid ${col.line}` }}>
                    <td style={{ padding: "3px 6px", whiteSpace: "nowrap" }}>{c.fmtShort(d)}</td>
                    {opts.bangla && <td style={{ padding: "3px 6px", whiteSpace: "nowrap", color: col.muted }}>{toBengaliDate(d).formatted}</td>}
                    {opts.hijri && <td style={{ padding: "3px 6px", whiteSpace: "nowrap", color: col.muted }}>{(() => { const hd = toHijriDate(d); return t(hd.formatted, `${t.num(hd.day)} ${HIJRI_MONTHS_BN[hd.monthIndex]} ${t.num(hd.year)} হিজরি`); })()}</td>}
                    <td style={{ padding: "3px 6px", fontWeight: 600 }}>{c.holidayName(h)}</td>
                    <td style={{ padding: "3px 6px", color: col.muted }}>{c.typeLabel(h)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{ fontSize: 7, color: col.muted, marginTop: 6 }}>{t("Source", "সূত্র")}: {t.tr(entry, "notice")}</div>
        </div>
      )}
    </div>
  );
}

function ExportDialog({ open, onClose, year, base, onExport }) {
  const { t } = useCal();
  const [o, setO] = useState(base);
  // reset to the current view options each time the dialog opens
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (open) setO(base); }, [open]);
  return (
    <Modal open={open} onClose={onClose}>
      <p className="flex items-center gap-2 pr-10 font-display text-2xl font-bold"><FileDown size={20} style={{ color: "var(--tx-amber)" }} /> {t("Export PDF", "PDF এক্সপোর্ট")}</p>
      <p className="mt-1 text-sm opacity-65">{t(`The ${year} calendar on A4 landscape.`, `${t.num(year)} সালের ক্যালেন্ডার, A4 ল্যান্ডস্কেপ।`)}</p>

      <p className="mt-5 text-sm font-medium">{t("Theme", "থিম")}</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {[["light", Sun, t("Light", "লাইট")], ["dark", Moon, t("Dark", "ডার্ক")]].map(([id, Icon, label]) => (
          <button key={id} onClick={() => setO({ ...o, theme: id })} aria-pressed={o.theme === id}
            className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-sm font-medium ${o.theme === id ? "border-transparent bg-[var(--color-amber)] text-[var(--color-ink)]" : "border-current/15 hover:bg-current/5"}`}>
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      <p className="mt-5 text-sm font-medium">{t("Include", "যা থাকবে")}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Check checked={o.holidays} onChange={(v) => setO({ ...o, holidays: v })} color={RED}>{t("Holidays", "ছুটির দিন")}</Check>
        <Check checked={o.bangla} onChange={(v) => setO({ ...o, bangla: v })} color="var(--color-teal)">{t("Bangla dates", "বাংলা তারিখ")}</Check>
        <Check checked={o.hijri} onChange={(v) => setO({ ...o, hijri: v })} color="var(--color-violet)">{t("Hijri (Arabic) dates", "হিজরি (আরবি) তারিখ")}</Check>
      </div>

      <button onClick={() => onExport(o)} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full py-3 font-semibold text-black" style={{ background: "#f5c518" }}>
        <FileDown size={16} /> {t("Export PDF", "PDF এক্সপোর্ট করুন")}
      </button>
      <p className="mt-2 text-center text-[11px] opacity-55">{t('In the print window, choose "Save as PDF". Turn on "Background graphics" for the dark theme.', 'প্রিন্ট উইন্ডোতে "Save as PDF" বেছে নিন। ডার্ক থিমের জন্য "Background graphics" চালু রাখুন।')}</p>
    </Modal>
  );
}

// ---------- page ----------
export default function Calendar() {
  const c = useCal();
  const { t } = c;
  // `now` is null in the pre-rendered HTML and fills in right after load.
  const now = useNow();
  const [active, setActive] = useState(null);
  const [params, setParams] = useSearchParams();
  const [opts, setOpts] = useState({ holidays: true, bangla: false, hijri: false });
  const [convertOpen, setConvertOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [printOpts, setPrintOpts] = useState(null);
  const [focusISO, setFocusISO] = useState(null);

  const next = now && nextHoliday(now);
  const nextDate = next && parseISO(next.date);
  const daysToNext = next ? daysBetween(now, nextDate) : null;

  const fallbackYear = new Date().getFullYear();
  const requested = Number(params.get("year"));
  // ?year= is applied right after load (the pre-rendered HTML always shows the default year).
  const year = now && requested >= MIN_YEAR && requested <= MAX_YEAR ? requested : fallbackYear;
  const setYear = (y) => {
    setActive(null);
    setParams(y === fallbackYear ? {} : { year: String(y) }, { replace: true });
  };

  const entry = yearInfo(year);
  const stats = yearStats(year);
  const bengali = now ? toBengaliDate(now).formatted : "";
  const hijriToday = now ? toHijriDate(now) : null;
  const showHolidays = opts.holidays;

  // Converter → jump to the date and highlight it.
  const goTo = (date) => {
    setConvertOpen(false);
    setYear(date.getFullYear());
    setFocusISO(toISO(date));
    setTimeout(() => document.getElementById(`cal-month-${date.getMonth()}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 350);
  };

  // PDF export: render the print layout, then open the print dialog.
  useEffect(() => {
    if (!printOpts) return;
    const done = () => setPrintOpts(null);
    window.addEventListener("afterprint", done, { once: true });
    const id = setTimeout(() => window.print(), 300);
    return () => { clearTimeout(id); window.removeEventListener("afterprint", done); };
  }, [printOpts]);

  return (
    <>
      <SEO
        title={t("Calendar — Bangladesh Govt Holidays, Bangla & Hijri Dates", "ক্যালেন্ডার — বাংলাদেশ সরকারি ছুটি, বাংলা ও হিজরি তারিখ")}
        description={t(
          "A Bangladesh government holiday based calendar: official holiday lists by year, Bangla (Bangabda) and Hijri dates, a date converter, a next-holiday countdown and PDF export.",
          "বাংলাদেশ সরকারি ছুটির ভিত্তিতে তৈরি ক্যালেন্ডার: বছরভিত্তিক সরকারি ছুটির তালিকা, বাংলা (বঙ্গাব্দ) ও হিজরি তারিখ, তারিখ রূপান্তর, পরের ছুটির কাউন্টডাউন আর PDF এক্সপোর্ট।"
        )}
      />

      <section className="relative overflow-hidden px-5 pb-10 pt-28 md:px-8">
        <Doodles theme="tools" />
        <div className="relative mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center gap-3">
            <BackToOthers />
            <p className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: "var(--tx-amber)" }}>{t("Extras · Calendar", "এক্সট্রা · ক্যালেন্ডার")}</p>
          </div>
          <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">{t("Calendar", "ক্যালেন্ডার")}</h1>
          <p className="mt-3 max-w-2xl text-base opacity-70">
            {t(
              "A Bangladesh government holiday based calendar — with Bangla and Hijri dates, a date converter and PDF export. Hover over (or tap) a red date to see the holiday.",
              "বাংলাদেশ সরকারি ছুটির ভিত্তিতে তৈরি ক্যালেন্ডার — সঙ্গে বাংলা ও হিজরি তারিখ, তারিখ রূপান্তর আর PDF এক্সপোর্ট। কোন ছুটি জানতে লাল তারিখে মাউস রাখুন (বা ট্যাপ করুন)।"
            )}
          </p>

          {/* Today + next holiday */}
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <GlassCard className="flex min-w-0 items-center gap-5 border-current/10 p-6">
              <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--color-teal) 18%, transparent)" }}>
                <span className="font-mono text-[10px] uppercase opacity-70">{now ? now.toLocaleDateString(t.locale, { month: "short" }) : " "}</span>
                <span className="font-display text-3xl font-bold leading-none">{now ? t.num(now.getDate()) : "–"}</span>
              </div>
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wide opacity-55"><CalendarDays size={12} /> {t("Today", "আজ")}</p>
                <p className="mt-1 truncate font-display text-lg font-semibold">{now ? c.fmtLong(now) : " "}</p>
                <p className="truncate text-sm opacity-65">{now ? `${bengali} · ${t(hijriToday.formatted, `${t.num(hijriToday.day)} ${HIJRI_MONTHS_BN[hijriToday.monthIndex]} ${t.num(hijriToday.year)}`)}` : " "}</p>
              </div>
            </GlassCard>

            <GlassCard className="flex min-w-0 items-center gap-5 border-current/10 p-6">
              <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl text-white" style={{ background: RED }}>
                {daysToNext === 0 ? <PartyPopper size={28} /> : (
                  <>
                    <span className="font-display text-3xl font-bold leading-none">{daysToNext != null ? t.num(daysToNext) : "—"}</span>
                    <span className="font-mono text-[10px] uppercase">{t(daysToNext === 1 ? "day" : "days", "দিন")}</span>
                  </>
                )}
              </div>
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wide opacity-55">
                  <Hourglass size={12} /> {daysToNext === 0 ? t("Holiday today", "আজ ছুটি") : t("Next holiday", "পরের ছুটি")}
                </p>
                {next ? (
                  <>
                    <p className="mt-1 truncate font-display text-lg font-semibold" title={next.holidays.map((h) => c.holidayName(h)).join(" & ")}>{next.holidays.map((h) => c.holidayName(h)).join(" & ")}</p>
                    <p className="truncate text-sm opacity-65">{c.fmtLong(nextDate)} · {c.relative(daysToNext)}</p>
                  </>
                ) : !now ? (
                  <>
                    {/* Same height as the filled card, so nothing jumps when the date arrives after load. */}
                    <p className="mt-1 font-display text-lg font-semibold">&nbsp;</p>
                    <p className="text-sm">&nbsp;</p>
                  </>
                ) : (
                  <p className="mt-1 text-sm opacity-65">{t("The government hasn't published the next holiday list yet — check back soon.", "সরকার এখনো পরের ছুটির তালিকা প্রকাশ করেনি — কিছুদিন পর আবার দেখুন।")}</p>
                )}
              </div>
            </GlassCard>
          </div>
        </div>
      </section>

      <section className="px-5 pb-16 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-3xl font-bold">{t.num(year)}</h2>
            <YearPicker year={year} setYear={setYear} />
          </div>

          {/* view options + tools */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <Check checked={opts.holidays} onChange={(v) => setOpts({ ...opts, holidays: v })} color={RED}>{t("Holidays", "ছুটির দিন")}</Check>
              <Check checked={opts.bangla} onChange={(v) => setOpts({ ...opts, bangla: v })} color="var(--color-teal)">{t("Bangla date", "বাংলা তারিখ")}</Check>
              <Check checked={opts.hijri} onChange={(v) => setOpts({ ...opts, hijri: v })} color="var(--color-violet)">{t("Hijri (Arabic) date", "হিজরি (আরবি) তারিখ")}</Check>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setConvertOpen(true)} className="flex items-center gap-1.5 rounded-full border border-current/15 px-4 py-2 text-xs font-semibold hover:bg-current/10">
                <ArrowLeftRight size={14} /> {t("Convert date", "তারিখ রূপান্তর")}
              </button>
              <button onClick={() => setExportOpen(true)} className="flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-black" style={{ background: "#f5c518" }}>
                <FileDown size={14} /> {t("Export PDF", "PDF এক্সপোর্ট")}
              </button>
            </div>
          </div>

          {showHolidays && (stats ? (
            <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: t("Public holidays", "সরকারি ছুটি"), value: t.num(stats.total), hint: t(`${stats.general} general · ${stats.executive} executive order`, `${t.num(stats.general)}টি সাধারণ · ${t.num(stats.executive)}টি নির্বাহী আদেশে`) },
                { label: t("Fall on Fri / Sat", "শুক্র/শনিবারে পড়েছে"), value: t.num(stats.onWeekend), hint: t("No extra day off", "বাড়তি ছুটি নেই") },
                { label: t("Effective days off", "কার্যকর ছুটি"), value: t.num(stats.effective), hint: t("Holidays on weekdays", "কর্মদিবসে পড়া ছুটি") },
                {
                  label: t("Longest break", "সবচেয়ে লম্বা ছুটি"),
                  value: t(`${stats.longestBreak.length} days`, `${t.num(stats.longestBreak.length)} দিন`),
                  hint: stats.longestBreak.from && `${c.fmtDay(stats.longestBreak.from)} – ${c.fmtDay(stats.longestBreak.to)}${t(", with weekend", ", সাপ্তাহিক ছুটিসহ")}`,
                },
              ].map((s) => (
                <GlassCard key={s.label} className="border-current/10 p-4">
                  <p className="font-display text-2xl font-bold">{s.value}</p>
                  <p className="text-sm font-medium">{s.label}</p>
                  <p className="mt-0.5 text-[11px] opacity-55">{s.hint}</p>
                </GlassCard>
              ))}
            </div>
          ) : (
            <GlassCard className="mb-5 flex items-start gap-4 border-current/10 p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style={{ background: "color-mix(in srgb, var(--color-amber) 20%, transparent)" }}>
                <Clock4 size={20} style={{ color: "var(--tx-amber)" }} />
              </span>
              <div>
                {year > lastDeclaredYear ? (
                  <>
                    <p className="font-display text-lg font-semibold">{t(`The ${year} holiday list hasn't been declared yet`, `${t.num(year)} সালের ছুটির তালিকা এখনো ঘোষণা হয়নি`)}</p>
                    <p className="mt-1 text-sm opacity-70">
                      {t(
                        `The government usually announces next year's holidays around October–November. Have patience — the ${year} holidays will show up here as soon as the official list is out. Until then, only the Friday & Saturday weekends are marked.`,
                        `সাধারণত অক্টোবর–নভেম্বরে সরকার পরের বছরের ছুটি ঘোষণা করে। একটু ধৈর্য ধরুন — সরকারি তালিকা প্রকাশ হলেই ${t.num(year)} সালের ছুটি এখানে দেখা যাবে। ততদিন শুধু শুক্র ও শনিবারের সাপ্তাহিক ছুটি দেখানো হচ্ছে।`
                      )}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-display text-lg font-semibold">{t(`No holiday record for ${year}`, `${t.num(year)} সালের ছুটির কোনো তথ্য নেই`)}</p>
                    <p className="mt-1 text-sm opacity-70">
                      {t(`Government holidays are recorded here from ${firstYear} onward, so ${year} shows the plain calendar with Friday & Saturday weekends only.`, `এখানে ${t.num(firstYear)} সাল থেকে সরকারি ছুটির তথ্য রাখা আছে, তাই ${t.num(year)} সালে শুধু শুক্র ও শনিবারের সাপ্তাহিক ছুটিসহ সাধারণ ক্যালেন্ডার দেখানো হচ্ছে।`)}
                    </p>
                  </>
                )}
              </div>
            </GlassCard>
          ))}

          {/* Legend */}
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            {showHolidays && <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded" style={{ background: RED }} /> {t("Government holiday", "সরকারি ছুটি")}</span>}
            {showHolidays && <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded" style={{ background: REGIONAL }} /> {t("Hill districts only", "শুধু পার্বত্য জেলা")}</span>}
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-current/15" /> {t("Weekend (Fri, Sat)", "সাপ্তাহিক ছুটি (শুক্র, শনি)")}</span>
            {showHolidays && <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border border-dashed border-current/50" /> {t("Weekend made a working day", "সাপ্তাহিক ছুটির দিনে অফিস খোলা")}</span>}
            <span className="flex items-center gap-1.5"><span className={`h-3 w-3 rounded ring-2 ${TODAY_RING}`} /> {t("Today", "আজ")}</span>
            {opts.bangla && <span style={{ color: "var(--tx-teal)" }}>{t("small numbers: Bangla date", "ছোট সংখ্যা: বাংলা তারিখ")}</span>}
            {opts.hijri && <span style={{ color: "var(--tx-violet)" }}>{t("small Arabic numbers: Hijri date", "ছোট আরবি সংখ্যা: হিজরি তারিখ")}</span>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 12 }, (_, m) => (
              <MonthCard key={`${year}-${m}`} year={year} month={m} today={now} active={active} setActive={setActive} opts={opts} focusISO={focusISO} />
            ))}
          </div>

          {showHolidays && entry && (
            <p className="mt-5 flex items-start gap-2 text-xs opacity-65">
              <Info size={13} className="mt-0.5 shrink-0" />
              <span>
                {t("Source", "সূত্র")}: {t.tr(entry, "notice")}{" "}
                <a href={entry.noticeUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 underline underline-offset-2">
                  {t("official PDF", "সরকারি PDF")} <ExternalLink size={10} />
                </a>
                {stats.changes > 0 && t(", plus later government amendments (marked in the list below)", ", সঙ্গে পরবর্তী সরকারি সংশোধনী (নিচের তালিকায় চিহ্নিত)")}.{" "}
                {t.lang === "bn" ? null : "Holidays marked"} <Moon size={10} className="inline" /> {t("depend on the moon sighting and may move by a day.", "চিহ্নিত ছুটিগুলো চাঁদ দেখা সাপেক্ষে, এক দিন এদিক-ওদিক হতে পারে।")}
              </span>
            </p>
          )}
        </div>
      </section>

      {/* Full list — also gives search engines the holiday names as plain text */}
      {showHolidays && entry && (
        <section className="px-5 pb-28 md:px-8">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-5 font-display text-2xl font-semibold">{t(`All ${year} holidays`, `${t.num(year)} সালের সব ছুটি`)}</h2>
            <GlassCard className="overflow-hidden border-current/10">
              <ul className="divide-y divide-current/10">
                {entry.holidays.map((h) => {
                  const date = parseISO(h.date);
                  const days = now ? daysBetween(now, date) : null;
                  return (
                    <li key={`${h.date}-${h.name}`} className={`flex items-center gap-3 px-3 py-3 text-sm sm:gap-4 sm:px-4 ${days !== null && days < 0 ? "opacity-50" : ""}`}>
                      <span className="h-8 w-1 shrink-0 rounded-full" style={{ background: h.region ? REGIONAL : RED }} />
                      <span className="w-20 shrink-0 font-mono text-[11px] opacity-70 sm:w-28 sm:text-xs">{c.fmtShort(date)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="font-medium">{c.holidayName(h)}</span>
                        {c.holidayAlt(h) && <span className="block text-xs opacity-55 sm:ml-2 sm:inline">{c.holidayAlt(h)}</span>}
                        <span className="block text-[11px] opacity-55">
                          {h.region ? `${t("Regional", "আঞ্চলিক")} · ${t.tr(h, "region")}` : c.typeLabel(h)}
                          {h.moon && t(" · moon sighting", " · চাঁদ দেখা সাপেক্ষে")}
                          {(date.getDay() === 5 || date.getDay() === 6) && t(" · on weekend", " · সাপ্তাহিক ছুটির দিনে")}
                        </span>
                        {h.change && <span className="block text-[11px]" style={{ color: "var(--tx-amber)" }}>{t.tr(h, "change")}</span>}
                      </span>
                      <span className="hidden shrink-0 text-xs opacity-60 sm:block">{days !== null ? c.relative(days) : ""}</span>
                    </li>
                  );
                })}
              </ul>
            </GlassCard>
          </div>
        </section>
      )}
      {!(showHolidays && entry) && <div className="pb-20" />}

      <DateConverter open={convertOpen} onClose={() => setConvertOpen(false)} initial={now} onGo={goTo} />
      <ExportDialog open={exportOpen} onClose={() => setExportOpen(false)} year={year} base={opts.theme ? opts : { ...opts, theme: "light" }}
        onExport={(o) => { setExportOpen(false); setPrintOpts(o); }} />
      {printOpts && typeof document !== "undefined" && createPortal(<PrintCalendar year={year} opts={printOpts} />, document.body)}
    </>
  );
}
