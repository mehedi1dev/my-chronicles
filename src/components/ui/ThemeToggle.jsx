import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
import { useT } from "../../i18n";

export default function ThemeToggle() {
  const t = useT();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      onClick={toggleTheme}
      aria-label={t("Toggle theme", "থিম বদলান")}
      className="relative flex h-9 w-16 items-center rounded-full border border-current/15 bg-current/5 px-1"
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-amber)] text-[var(--color-ink)]"
        style={{ marginLeft: isDark ? "auto" : 0 }}
      >
        {isDark ? <Moon size={14} /> : <Sun size={14} />}
      </motion.span>
    </button>
  );
}
