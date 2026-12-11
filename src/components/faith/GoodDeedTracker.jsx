import { motion } from "framer-motion";
import { Sparkles, Circle } from "lucide-react";
import GlassCard from "../ui/GlassCard";
import { goodDeeds, goodDeedsBn } from "../../data/faith";
import { useT } from "../../i18n";

export default function GoodDeedTracker() {
  const t = useT();
  const deeds = t.lang === "bn" ? goodDeedsBn : goodDeeds;
  return (
    <GlassCard className="mx-auto max-w-xl p-6 border-current/10 sm:p-8">
      <p className="mb-1 flex items-center justify-center gap-1.5 text-center font-display text-base font-semibold">
        <Sparkles size={15} style={{ color: "var(--tx-amber)" }} /> {t("Small good deeds worth remembering", "মনে রাখার মতো ছোট ছোট ভালো কাজ")}
      </p>
      <p className="mb-5 text-center text-xs opacity-55">{t("A gentle list — no pressure, just a nudge.", "একটি কোমল তালিকা — কোনো চাপ নেই, শুধু একটু মনে করিয়ে দেওয়া।")}</p>
      <div className="space-y-2">
        {deeds.map((deed, i) => (
          <motion.div
            key={deed}
            initial={{ opacity: 0, x: -8 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-3 rounded-xl border border-current/10 px-4 py-2.5 text-sm"
          >
            <Circle size={8} fill="var(--color-teal)" style={{ color: "var(--tx-teal)" }} />
            <span className="opacity-80">{deed}</span>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
}
