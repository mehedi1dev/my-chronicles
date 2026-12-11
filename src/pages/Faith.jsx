import { motion } from "framer-motion";
import SEO from "../components/ui/SEO";
import SectionTitle from "../components/ui/SectionTitle";
import Doodles from "../components/ui/Doodles";
import QuranSlider from "../components/faith/QuranSlider";
import PrayerTimes from "../components/faith/PrayerTimes";
import HadithSlider from "../components/faith/HadithSlider";
import NamesOfAllah from "../components/faith/NamesOfAllah";
import DailyDua from "../components/faith/DailyDua";
import LifeJourney from "../components/faith/LifeJourney";
import ProphetsJourney from "../components/faith/ProphetsJourney";
import IslamicCalendar from "../components/faith/IslamicCalendar";
import GoodDeedTracker from "../components/faith/GoodDeedTracker";
import GratitudeList from "../components/faith/GratitudeList";
import { gratitudeList, gratitudeListBn } from "../data/faith";
import { useT } from "../i18n";

export default function Faith() {
  const t = useT();
  const eyebrow = (n, en, bn) => `${t.num(n)} — ${t(en, bn)}`;

  return (
    <div className="relative">
      <SEO
        title={t("Faith", "ঈমান ও ইবাদত — নামাজের সময়, কুরআন ও দোয়া")}
        description={t(
          "Qur'an verses, live prayer times for Dhaka and your location, Hijri and Bangla dates, the 99 Names of Allah, hadith and daily duas.",
          "আজকের নামাজের সময় (ঢাকা ও আপনার অবস্থান), বাংলা উচ্চারণ ও অর্থসহ কুরআনের আয়াত, আল্লাহর ৯৯ নাম, হাদিস, প্রতিদিনের দোয়া এবং হিজরি ও বাংলা তারিখ।"
        )}
      />
      <Doodles theme="faith" />

      <div className="relative">
        {/* Custom hero: text left, animated Names of Allah spotlight right */}
        <section className="relative overflow-hidden pt-36 pb-16 px-5 md:px-8">
          <div className="relative mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-2">
            <div className="text-center md:text-left">
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-mono text-xs uppercase tracking-[0.25em] opacity-60"
                style={{ color: "var(--tx-amber)" }}
              >
                {t("Faith", "ঈমান")}
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="mt-3 font-display text-4xl font-bold sm:text-5xl"
              >
                {t("A quiet part of the everyday", "প্রতিদিনের এক নীরব অংশ")}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mt-4 max-w-md text-base opacity-70 mx-auto md:mx-0"
              >
                {t(
                  "A few verses, today's prayer times, and words from the Prophet ﷺ — small anchors through the day.",
                  "কয়েকটি আয়াত, আজকের নামাজের সময় আর নবী ﷺ-এর বাণী — সারাদিনের ছোট ছোট নোঙর।"
                )}
              </motion.p>
            </div>
            <NamesOfAllah compact />
          </div>
        </section>

        <section className="relative py-14 px-5 md:px-8">
          <SectionTitle eyebrow={eyebrow("01", "Qur'an", "কুরআন")} title={t("Verses I return to", "যে আয়াতগুলোতে বারবার ফিরে যাই")} align="center" />
          <QuranSlider />
        </section>

        <section className="cv-auto relative py-14 px-5 md:px-8">
          <SectionTitle eyebrow={eyebrow("02", "Prayer times", "নামাজের সময়")} title={t("Today, wherever you are", "আজ, আপনি যেখানেই থাকুন")} align="center" />
          <PrayerTimes />
        </section>

        <section className="cv-auto relative py-14 px-5 md:px-8">
          <SectionTitle eyebrow={eyebrow("03", "A reminder", "একটি স্মরণ")} title={t("Every soul will taste death", "প্রত্যেক প্রাণীই মৃত্যুর স্বাদ গ্রহণ করবে")} align="center" />
          <LifeJourney />
        </section>

        <section className="cv-auto relative py-14 px-5 md:px-8">
          <SectionTitle eyebrow={eyebrow("04", "Daily Dua", "প্রতিদিনের দোয়া")} title={t("Words I keep close", "যে দোয়াগুলো সবসময় কাছে রাখি")} align="center" />
          <DailyDua />
        </section>

        <section className="cv-auto relative py-14 px-5 md:px-8">
          <SectionTitle
            eyebrow={eyebrow("05", "Prophets' Journey", "নবীদের পথচলা")}
            title={t("From Adam to Muhammad ﷺ", "আদম (আ.) থেকে মুহাম্মদ ﷺ")}
            subtitle={t("Every prophet named in the Qur'an, one step at a time.", "কুরআনে উল্লিখিত প্রত্যেক নবী, এক এক ধাপে।")}
            align="center"
          />
          <ProphetsJourney />
        </section>

        <section className="cv-auto relative py-14 px-5 md:px-8">
          <SectionTitle eyebrow={eyebrow("06", "Small acts", "ছোট আমল")} title={t("A little good-deed nudge", "ভালো কাজের ছোট্ট একটু তাগিদ")} align="center" />
          <GoodDeedTracker />
        </section>

        <section className="cv-auto relative py-14 px-5 md:px-8">
          <SectionTitle eyebrow={eyebrow("07", "Hadith", "হাদিস")} title={t("Words from the Prophet ﷺ", "নবী ﷺ-এর বাণী")} align="center" />
          <HadithSlider />
        </section>

        <section className="cv-auto relative py-14 px-5 md:px-8">
          <SectionTitle eyebrow={eyebrow("08", "Islamic Calendar", "ইসলামি ক্যালেন্ডার")} title={t("Occasions worth marking", "যে দিনগুলো স্মরণীয়")} align="center" />
          <IslamicCalendar />
        </section>

        <section className="cv-auto relative py-14 px-5 md:px-8 pb-28">
          <SectionTitle eyebrow={eyebrow("09", "Gratitude", "কৃতজ্ঞতা")} title={t("A short list, kept honest", "ছোট একটি তালিকা, সৎভাবে রাখা")} align="center" />
          <GratitudeList items={t.lang === "bn" ? gratitudeListBn : gratitudeList} />
        </section>
      </div>
    </div>
  );
}
