import { motion } from "framer-motion";
import { profile } from "../../data/profile";
import SectionTitle from "../ui/SectionTitle";
import Doodles from "../ui/Doodles";
import ProfilePortrait from "../ui/ProfilePortrait";
import { experienceSince } from "../../utils/experience";
import { Sparkles } from "lucide-react";
import { useT } from "../../i18n";

const EXPERIENCE_START = "2023-05-01";

export default function About() {
  const t = useT();
  const experience = experienceSince(EXPERIENCE_START, t.lang);
  const bio = t.tr(profile, "bio");

  return (
    <section id="about" className="relative overflow-hidden py-24 px-5 md:px-8">
      <Doodles theme="education" />
      {/* One grid for the whole section: title + text on the left, and the motto circle on the
          right spanning both rows, so it sits in the vertical middle of the section.
          On phones it stacks: title, circle, text. */}
      <div className="relative mx-auto grid max-w-5xl gap-10 md:grid-cols-5 md:gap-y-0">
        <div className="md:col-span-3 md:col-start-1 md:row-start-1">
          <SectionTitle
            eyebrow={t("About me", "আমার সম্পর্কে")}
            title={t("A developer who works best near a window and a coffee cup.", "জানালার পাশে এক কাপ কফি হাতে যে Developer সবচেয়ে ভালো কাজ করে।")}
          />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 md:mb-10"
            style={{ background: "color-mix(in srgb, var(--color-amber) 16%, transparent)" }}
          >
            <Sparkles size={15} style={{ color: "var(--tx-amber)" }} />
            <span className="text-sm">
              <span className="font-display font-semibold" style={{ color: "var(--tx-amber)" }}>{experience}</span>
              {t(" of hands-on experience — and counting", " হাতে-কলমে কাজের অভিজ্ঞতা — এবং বেড়েই চলেছে")}
            </span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="md:col-span-2 md:col-start-4 md:row-span-2 md:row-start-1 md:self-center"
        >
          <ProfilePortrait />
        </motion.div>

        <div className="space-y-6 md:col-span-3 md:col-start-1 md:row-start-2">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-base leading-relaxed opacity-80 md:text-lg"
          >
            {bio.join(" ")}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass rounded-2xl p-6"
          >
            <p className="font-mono text-xs uppercase tracking-wide opacity-50">{t("Current goal", "বর্তমান লক্ষ্য")}</p>
            <p className="mt-2 text-sm leading-relaxed opacity-80">{t.tr(profile, "goal")}</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
