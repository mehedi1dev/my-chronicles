// Thin adapter — actual data lives in /db/faith.json.
import db from "../../db/faith.json";

export const quranVerses = db.quranVerses;
export const hadithQuotes = db.hadithQuotes;
export const fallbackPrayerTimes = db.fallbackPrayerTimes;
export const namesOfAllah = db.namesOfAllah;
export const dailyDuas = db.dailyDuas;
export const lifeStages = db.lifeStages;
export const prophetsJourney = db.prophetsJourney;
export const islamicCalendar = db.islamicCalendar;
export const goodDeeds = db.goodDeeds;
export const goodDeedsBn = db.goodDeedsBn;
export const dreamMosques = db.dreamMosques;
export const gratitudeList = db.gratitudeList;
export const gratitudeListBn = db.gratitudeListBn;

// Bangla names for the prayer-time keys returned by the Aladhan API.
export const prayerNamesBn = {
  Fajr: "ফজর",
  Sunrise: "সূর্যোদয়",
  Dhuhr: "যোহর",
  Asr: "আসর",
  Maghrib: "মাগরিব",
  Isha: "এশা",
};

// Hijri months (1–12) in Bangla.
export const hijriMonthsBn = [
  "মুহাররম", "সফর", "রবিউল আউয়াল", "রবিউস সানি", "জমাদিউল আউয়াল", "জমাদিউস সানি",
  "রজব", "শাবান", "রমজান", "শাওয়াল", "জিলকদ", "জিলহজ",
];
