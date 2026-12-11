// Bangla (Bangabda) dates using Bangladesh's revised national calendar
// (in use since 1427 BS / 2020): Pohela Boishakh is always 14 April; Boishakh
// to Ashwin have 31 days, Kartik to Magh 30, Falgun 29 (30 in a Gregorian
// leap year) and Chaitra 30. This matches the dates printed on the
// government holiday notices (e.g. 21 Feb = ৮ ফাল্গুন, 16 Dec = ১ পৌষ).

export const BENGALI_MONTHS = [
  "বৈশাখ", "জ্যৈষ্ঠ", "আষাঢ়", "শ্রাবণ", "ভাদ্র", "আশ্বিন",
  "কার্তিক", "অগ্রহায়ণ", "পৌষ", "মাঘ", "ফাল্গুন", "চৈত্র",
];
export const BENGALI_MONTHS_EN = [
  "Boishakh", "Joishtho", "Asharh", "Srabon", "Bhadro", "Ashwin",
  "Kartik", "Ogrohayon", "Poush", "Magh", "Falgun", "Choitro",
];

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBengaliNumeral(num) {
  return String(num).replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)]);
}

const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const DAY = 86400000;

export function toBengaliDate(date = new Date()) {
  const gYear = date.getFullYear();
  const d = new Date(gYear, date.getMonth(), date.getDate());
  const afterNewYear = d >= new Date(gYear, 3, 14);
  const startYear = afterNewYear ? gYear : gYear - 1;
  const bengaliYear = startYear - 593;

  // Falgun falls in February of the following Gregorian year.
  const lengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, isLeap(startYear + 1) ? 30 : 29, 30];
  let remaining = Math.round((d - new Date(startYear, 3, 14)) / DAY);
  let monthIndex = 0;
  while (monthIndex < 11 && remaining >= lengths[monthIndex]) {
    remaining -= lengths[monthIndex];
    monthIndex++;
  }
  const day = remaining + 1;

  return {
    day,
    monthIndex,
    month: BENGALI_MONTHS[monthIndex],
    monthEn: BENGALI_MONTHS_EN[monthIndex],
    year: bengaliYear,
    formatted: `${toBengaliNumeral(day)} ${BENGALI_MONTHS[monthIndex]} ${toBengaliNumeral(bengaliYear)}`,
    short: `${toBengaliNumeral(day)} ${BENGALI_MONTHS[monthIndex]}`,
  };
}

// Inverse: Bangla date -> Gregorian Date (month index 0–11, Bangla year).
export function fromBengaliDate(bYear, monthIndex, day) {
  const startYear = bYear + 593;
  const lengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, isLeap(startYear + 1) ? 30 : 29, 30];
  let offset = day - 1;
  for (let i = 0; i < monthIndex; i++) offset += lengths[i];
  return new Date(startYear, 3, 14 + offset);
}

export function bengaliMonthLength(bYear, monthIndex) {
  const startYear = bYear + 593;
  return [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, isLeap(startYear + 1) ? 30 : 29, 30][monthIndex];
}
