import { Sparkles } from "lucide-react";
import { goodDeeds, goodDeedsBn } from "../../data/faith";
import { useT } from "../../i18n";

// Two layers of small good deeds drifting in opposite directions (pauses on hover).
// Each layer holds its deeds four times so the loop is seamless; the copies are
// aria-hidden and hidden entirely when the visitor prefers reduced motion.
export default function GoodDeedTracker() {
  const t = useT();
  const deeds = t.lang === "bn" ? goodDeedsBn : goodDeeds;
  const half = Math.ceil(deeds.length / 2);
  const layers = [deeds.slice(0, half), deeds.slice(half)];

  return (
    <div className="mx-auto max-w-4xl">
      <p className="mb-6 text-center text-sm opacity-60">
        {t("No pressure, just a nudge: pick one for today.", "কোনো চাপ নেই, শুধু একটু তাগিদ: আজকের জন্য একটি বেছে নিন।")}
      </p>
      <div className="space-y-3">
        {layers.map((row, r) => (
          <div key={r} className="deed-row">
            <div className={`deed-track ${r ? "rev" : ""}`}>
              {[...row, ...row, ...row, ...row].map((deed, i) => (
                <span
                  key={i}
                  aria-hidden={i >= row.length || undefined}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-current/10 bg-current/4 px-4 py-2 text-sm"
                >
                  <Sparkles size={13} style={{ color: r ? "var(--tx-amber)" : "var(--tx-teal)" }} />
                  <span className="opacity-85">{deed}</span>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
