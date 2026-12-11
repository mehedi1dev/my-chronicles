// Thin adapter — actual data lives in /db/holidays.json.
// When the government publishes a new year's list, add a "YYYY" block there;
// the calendar's year picker and countdown pick it up automatically.
import db from "../../db/holidays.json";

export const WEEKEND = db.weekend; // JS getDay() numbers — 5 = Friday, 6 = Saturday

// "2027-03-10" -> local Date (never shifts a day because of the time zone).
export function parseISO(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function toISO(date) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

// Years that have an official list, oldest first.
export const holidayYears = Object.keys(db.years).map(Number).sort((a, b) => a - b);
export const firstYear = holidayYears[0];
export const lastDeclaredYear = holidayYears.at(-1);
export const hasList = (year) => holidayYears.includes(year);
export const yearInfo = (year) => db.years[year] || null;

const allHolidays = Object.values(db.years)
  .flatMap((y) => y.holidays)
  .sort((a, b) => a.date.localeCompare(b.date));

// Holidays grouped by date — one date can carry more than one holiday
// (e.g. 20 May 2027 is both an Eid-ul-Azha day and Buddha Purnima).
export const holidaysByDate = allHolidays.reduce((map, h) => {
  (map[h.date] ||= []).push(h);
  return map;
}, {});

// Weekend days the government turned into working days.
export const workdaysByDate = Object.fromEntries(
  Object.values(db.years).flatMap((y) => (y.workdays || []).map((w) => [w.date, w]))
);

export const isWeekend = (date) => WEEKEND.includes(date.getDay()) && !workdaysByDate[toISO(date)];

const nationalOn = (iso) => (holidaysByDate[iso] || []).filter((h) => !h.region);

// Next national holiday on or after `from` (regional-only days are skipped).
export function nextHoliday(from = new Date()) {
  const today = toISO(from);
  const date = Object.keys(holidaysByDate)
    .sort()
    .find((d) => d >= today && nationalOn(d).length > 0);
  return date ? { date, holidays: nationalOn(date) } : null;
}

// Whole days between two local dates.
export function daysBetween(a, b) {
  const start = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  const end = new Date(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((end - start) / 86400000);
}

const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
const isOff = (date) => isWeekend(date) || nationalOn(toISO(date)).length > 0;

// Year summary: what you actually get off, plus the longest run of
// consecutive days off (holidays joined with Friday/Saturday weekends).
export function yearStats(year) {
  const entry = yearInfo(year);
  if (!entry) return null;
  const { holidays } = entry;
  const onWeekend = holidays.filter((h) => isWeekend(parseISO(h.date))).length;
  const dates = [...new Set(holidays.filter((h) => !h.region).map((h) => h.date))];

  let best = { length: 0 };
  for (const d of dates) {
    let from = parseISO(d);
    let to = parseISO(d);
    while (isOff(addDays(from, -1))) from = addDays(from, -1);
    while (isOff(addDays(to, 1))) to = addDays(to, 1);
    const length = daysBetween(from, to) + 1;
    if (length > best.length) best = { length, from, to };
  }

  return {
    total: holidays.length,
    general: holidays.filter((h) => h.type === "general").length,
    executive: holidays.filter((h) => h.type === "executive").length,
    changes: holidays.filter((h) => h.change).length,
    onWeekend,
    effective: holidays.length - onWeekend,
    longestBreak: best,
  };
}
