import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useT } from "../../i18n";

// Rendered into <body> through a portal: sections that use `content-visibility`
// (.cv-auto) or transforms would otherwise trap the fixed overlay inside them.
export default function Modal({ open, onClose, children, wide = false }) {
  const t = useT();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative max-h-[85vh] w-full overflow-y-auto rounded-3xl border border-current/10 bg-[var(--color-paper)] p-6 text-[var(--color-ink)] shadow-2xl dark:bg-[var(--color-ink)] dark:text-[var(--color-paper)] sm:p-8 ${
              wide ? "max-w-2xl" : "max-w-lg"
            }`}
          >
            <button
              onClick={onClose}
              aria-label={t("Close", "বন্ধ করুন")}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-current/10 hover:bg-current/20"
            >
              <X size={16} />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
