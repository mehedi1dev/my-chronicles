// Hijri (Islamic) dates via the browser's built-in Umm al-Qura calendar —
// no library needed. Bangladesh's moon-sighting dates can differ by a day.

export const HIJRI_MONTHS_EN = [
  "Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani", "Jumada al-Ula", "Jumada al-Akhirah",
  "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhu al-Qa'dah", "Dhu al-Hijjah",
];
export const HIJRI_MONTHS_AR = [
  "مُحَرَّم", "صَفَر", "رَبِيع الأَوَّل", "رَبِيع الآخِر", "جُمَادَى الأُولَى", "جُمَادَى الآخِرَة",
  "رَجَب", "شَعْبَان", "رَمَضَان", "شَوَّال", "ذُو القَعْدَة", "ذُو الحِجَّة",
];
export const HIJRI_MONTHS_BN = [
  "মুহাররম", "সফর", "রবিউল আউয়াল", "রবিউস সানি", "জমাদিউল আউয়াল", "জমাদিউস সানি",
  "রজব", "শাবান", "রমজান", "শাওয়াল", "জিলকদ", "জিলহজ",
];

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
export const toArabicNumeral = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[d]);

let fmt;
function parts(date) {
  fmt ||= new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" });
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12));
  const p = Object.fromEntries(fmt.formatToParts(utc).map((x) => [x.type, x.value]));
  return { day: Number(p.day), month: Number(p.month), year: Number(String(p.year).replace(/\D/g, "")) };
}

export function toHijriDate(date) {
  const { day, month, year } = parts(date);
  return {
    day,
    monthIndex: month - 1,
    year,
    month: HIJRI_MONTHS_EN[month - 1],
    monthAr: HIJRI_MONTHS_AR[month - 1],
    formatted: `${day} ${HIJRI_MONTHS_EN[month - 1]} ${year} AH`,
    arabic: `${toArabicNumeral(day)} ${HIJRI_MONTHS_AR[month - 1]} ${toArabicNumeral(year)}`,
  };
}

// Inverse: Hijri date -> Gregorian Date (search near an estimate).
export function fromHijriDate(hYear, monthIndex, day) {
  // Rough estimate, then walk until the Umm al-Qura parts match.
  const approx = new Date(Date.UTC(622, 6, 16) + ((hYear - 1) * 354.367 + monthIndex * 29.53 + (day - 1)) * 86400000);
  let d = new Date(approx.getUTCFullYear(), approx.getUTCMonth(), approx.getUTCDate());
  for (let i = 0; i < 80; i++) {
    const p = parts(d);
    const cmp = (p.year - hYear) * 400 + (p.month - 1 - monthIndex) * 31 + (p.day - day);
    if (cmp === 0) return d;
    d = new Date(d.getFullYear(), d.getMonth(), d.getDate() - Math.sign(cmp) * Math.max(1, Math.min(Math.abs(cmp), 20)));
  }
  return null; // day doesn't exist in that month (e.g. 30th of a 29-day month)
}
