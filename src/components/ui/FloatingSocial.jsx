import { motion } from "framer-motion";
import { ALL_LINKS } from "../../data/socials";
import { useT } from "../../i18n";

// Fixed bar, bottom left (only on wide screens, where it can’t cover page content): GitHub, LinkedIn, Facebook, Email.
export default function FloatingSocial() {
  const t = useT();
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.6, duration: 0.6 }}
      className="fixed bottom-6 left-6 z-40 hidden flex-col items-center gap-2.5 min-[1400px]:flex"
    >
      {ALL_LINKS.map(({ id, icon: Icon, href, label, labelBn, brand }) => (
        <a
          key={id}
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={t(label, labelBn)}
          title={t(label, labelBn)}
          className="glass group flex h-11 w-11 items-center justify-center rounded-full border-current/10 shadow-lg transition-transform hover:-translate-y-1 hover:scale-105"
        >
          <Icon size={17} className="transition-colors group-hover:text-(--brand)" style={{ "--brand": brand }} />
        </a>
      ))}
      <span className="mt-1 h-10 w-px bg-current/15" />
    </motion.div>
  );
}
