import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useT } from "../../i18n";

// Grid that shows only its first two rows until "Show all" is pressed.
// Columns: 1 on phones, 2 from md, 3 from xl — so two rows = 2 / 4 / 6 items.
// Done with CSS classes (not JS measurements) so the pre-rendered HTML matches.
const hideClass = (i) => (i < 2 ? "" : i < 4 ? "hidden md:block" : i < 6 ? "hidden xl:block" : "hidden");

export default function TwoRowGrid({ items, renderItem, resetKey }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [resetKey]); // collapse again when the tab changes

  const n = items.length;
  // Hide the button at breakpoints where everything already fits in two rows.
  const buttonClass = n <= 2 ? "hidden" : n <= 4 ? "md:hidden" : n <= 6 ? "xl:hidden" : "";

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item, i) => (
          <div key={item.id || i} className={`min-w-0 ${open ? "" : hideClass(i)}`}>
            {renderItem(item, i)}
          </div>
        ))}
      </div>

      {n > 2 && (
        <div className={`mt-5 flex justify-center ${open ? "" : buttonClass}`}>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="flex items-center gap-1.5 rounded-full px-6 py-2.5 text-sm font-semibold text-black shadow-md transition-transform hover:-translate-y-0.5"
            style={{ background: "#f5c518" }}
          >
            {open ? <>{t("Show less", "কম দেখান")} <ChevronUp size={16} /></> : <>{t(`Show all ${n}`, `সবগুলো দেখুন (${t.num(n)})`)} <ChevronDown size={16} /></>}
          </button>
        </div>
      )}
    </div>
  );
}
