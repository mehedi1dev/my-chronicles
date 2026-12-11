import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Code2, Coffee, Puzzle, Wrench, Rocket } from "lucide-react";
import { profile } from "../../data/profile";
import { useT } from "../../i18n";

// The tagline as a loop: Problems first → Tools second → Results always → Coffee included.
const STEPS = [
  { word: "Problems", tag: "first", wordBn: "সমস্যা", tagBn: "আগে", icon: Puzzle, color: "var(--tx-coral)" },
  { word: "Tools", tag: "second", wordBn: "টুলস", tagBn: "পরে", icon: Wrench, color: "var(--tx-teal)" },
  { word: "Results", tag: "always", wordBn: "ফলাফল", tagBn: "সবসময়", icon: Rocket, color: "var(--tx-violet)" },
  { word: "Coffee", tag: "included", wordBn: "কফি", tagBn: "সাথে আছেই", icon: Coffee, color: "var(--tx-amber)" },
];

export function MottoDisc() {
  const tr = useT();
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setI((n) => (n + 1) % STEPS.length), 2200);
    return () => clearTimeout(t);
  }, [i]); // restarts after a dot is clicked
  const step = STEPS[i];

  return (
    <div
      className="glass relative flex h-56 w-56 flex-col items-center justify-center overflow-hidden rounded-full shadow-2xl sm:h-64 sm:w-64"
      role="group"
      aria-label={tr.tr(profile, "tagline")}
    >
      {/* progress dots around the rim */}
      {STEPS.map((s, n) => {
        const angle = (n / STEPS.length) * 2 * Math.PI - Math.PI / 2;
        return (
          <button
            type="button"
            key={s.word}
            onClick={() => setI(n)}
            aria-label={tr.tr(s, "word")}
            aria-pressed={n === i}
            className="absolute z-10 h-2.5 w-2.5 cursor-pointer rounded-full transition-all duration-500 before:absolute before:-inset-2 before:content-[''] hover:scale-150"
            style={{
              left: `calc(50% + ${Math.cos(angle) * 42}% - 5px)`,
              top: `calc(50% + ${Math.sin(angle) * 42}% - 5px)`,
              background: n === i ? s.color : "color-mix(in srgb, currentColor 18%, transparent)",
              transform: n === i ? "scale(1.5)" : undefined,
            }}
          />
        );
      })}

      <AnimatePresence mode="wait">
        <motion.div
          key={step.word}
          initial={{ opacity: 0, y: 14, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -14, scale: 0.9 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col items-center"
        >
          <span
            className="flex h-16 w-16 items-center justify-center rounded-2xl"
            style={{ background: `color-mix(in srgb, ${step.color} 20%, transparent)` }}
          >
            <step.icon size={30} style={{ color: step.color }} />
          </span>
          <p className="mt-3 font-display text-3xl font-bold">{tr.tr(step, "word")}</p>
          <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: step.color }}>{tr.tr(step, "tag")}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function ProfilePortrait() {
  const t = useT();
  return (
    <div className="relative mx-auto flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
      {/* rotating conic-gradient light ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 rounded-full opacity-70 blur-md"
        style={{
          background:
            "conic-gradient(from 0deg, var(--color-amber), var(--color-coral), var(--color-teal), var(--color-violet), var(--color-amber))",
        }}
      />
      {/* soft ambient glow */}
      <div
        className="absolute inset-3 rounded-full blur-2xl opacity-40"
        style={{ background: "var(--color-amber)" }}
      />

      {/* motto disc — cycles through the tagline (swap for a photo later if you like) */}
      <MottoDisc />

      {/* floating tech badges */}
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 4, repeat: Infinity }}
        className="glass absolute -left-2 top-4 flex h-11 w-11 items-center justify-center rounded-full shadow-lg"
      >
        <Code2 size={18} style={{ color: "var(--tx-teal)" }} />
      </motion.div>
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 5, repeat: Infinity }}
        className="glass absolute -right-3 bottom-6 flex h-11 w-11 items-center justify-center rounded-full shadow-lg"
      >
        <Coffee size={18} style={{ color: "var(--tx-amber)" }} />
      </motion.div>

      {/* status pill */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1.5 text-xs shadow-lg"
      >
        <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full" style={{ background: "var(--color-teal)" }} />
        {t("Open to work", "কাজের জন্য প্রস্তুত")}
      </motion.div>
    </div>
  );
}
