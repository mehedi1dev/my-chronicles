import { motion } from "framer-motion";
import { Ghost, Mic } from "lucide-react";
import SectionTitle from "../ui/SectionTitle";
import GlassCard from "../ui/GlassCard";
import { useT } from "../../i18n";

export default function Testimonials() {
  const t = useT();
  return (
    <section className="relative py-24 px-5 md:px-8">
      <div className="mx-auto max-w-lg text-center">
        <SectionTitle eyebrow={t("Kind words", "কিছু ভালো কথা")} title={t("What people say", "মানুষ কী বলে")} align="center" />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <GlassCard className="p-10 border-current/10">
            <motion.div
              animate={{ y: [0, -6, 0], rotate: [0, -3, 3, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full"
              style={{ background: "color-mix(in srgb, var(--color-violet) 18%, transparent)" }}
            >
              <Ghost size={26} style={{ color: "var(--tx-violet)" }} />
            </motion.div>
            <p className="font-display text-lg font-semibold">{t("Nobody has said anything… yet.", "এখনো কেউ কিছু বলেনি… অন্তত এখন পর্যন্ত।")}</p>
            <p className="mt-2 text-sm opacity-65">
              {t(
                "This is the part where glowing client quotes are supposed to go. So far the silence has been deafening — possibly because I haven't asked anyone, possibly because they're still drafting something Shakespearean.",
                "এখানে ক্লায়েন্টদের প্রশংসায় ভরা কথাগুলো থাকার কথা। এখন পর্যন্ত চারদিক একদম চুপচাপ — হয়তো কাউকে জিজ্ঞেস করিনি বলে, নয়তো তাঁরা এখনো রবীন্দ্রনাথের মতো কিছু একটা লিখে চলেছেন।"
              )}
            </p>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs opacity-45">
              <Mic size={12} /> {t("Mic's open. Be the first —", "মাইক খোলা। প্রথম জন আপনিই হোন —")}{" "}
              <a href={t("/contact", "/bn/contact")} className="underline hover:opacity-100">{t("say hi", "হাই বলুন")}</a>{t(".", "।")}
            </p>
          </GlassCard>
        </motion.div>
      </div>
    </section>
  );
}
