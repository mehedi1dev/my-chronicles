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
      aria-label={isDark ? t("Switch to light theme", "লাইট থিমে যান") : t("Switch to dark theme", "ডার্ক থিমে যান")}
      title={isDark ? t("Light theme", "লাইট থিম") : t("Dark theme", "ডার্ক থিম")}
      className="relative flex h-9 w-16 items-center justify-between rounded-full border border-current/15 bg-current/5 px-1"
    >
      {/* sliding highlight behind the active icon; both icons always visible (like the EN/বাং switch) */}
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="absolute top-1/2 h-7 w-7 -translate-y-1/2 rounded-full bg-[var(--color-amber)]"
        style={isDark ? { right: 4 } : { left: 4 }}
      />
      <span className={`relative z-10 flex h-7 w-7 items-center justify-center transition-opacity ${isDark ? "opacity-60" : "text-[var(--color-ink)]"}`}>
        <Sun size={14} />
      </span>
      <span className={`relative z-10 flex h-7 w-7 items-center justify-center transition-opacity ${isDark ? "text-[var(--color-ink)]" : "opacity-60"}`}>
        <Moon size={14} />
      </span>
    </button>
  );
}
