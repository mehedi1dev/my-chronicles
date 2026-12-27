import { useRef, useState } from "react";
import { Maximize2, ExternalLink, MousePointerClick } from "lucide-react";
import { useT } from "../../i18n";

// Dhaka Ride is a separate static 3D game (three.js) served from /games/dhaka-ride/.
// It runs in an iframe so its keyboard handling and WebGL stay isolated from the site.
const SRC = "/games/dhaka-ride/index.html";
// Phones and small-memory computers get the game in its own tab: the site page then does not share its memory.
const ownTab = () => typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || (navigator.deviceMemory || 8) <= 4);

export default function DhakaRide() {
  const t = useT();
  const frame = useRef(null);
  const [started, setStarted] = useState(false);
  const start = () => {
    if (ownTab()) {
      const w = window.open(SRC, "_blank");
      if (w) w.opener = null;
      else window.location.href = SRC;
      return;
    }
    setStarted(true);
  };

  const fullscreen = () => {
    const el = frame.current;
    if (!el) return;
    (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el);
    el.focus();
  };

  return (
    <div className="w-full">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-black sm:aspect-video">
        {started ? (
          <iframe
            ref={frame}
            src={SRC}
            title="Dhaka Ride"
            className="absolute inset-0 h-full w-full border-0"
            allow="fullscreen; autoplay; gamepad"
            allowFullScreen
            onLoad={() => frame.current?.focus()}
          />
        ) : (
          // The game is ~40 MB of map data, so it only loads once someone chooses to play
          <button
            type="button"
            onClick={start}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_50%_40%,color-mix(in_srgb,var(--color-amber)_28%,transparent),transparent_70%)] text-white"
          >
            <span className="flex items-center gap-2 rounded-full bg-[var(--color-amber)] px-6 py-3 font-display text-base font-semibold text-[var(--color-ink)] shadow-lg transition-transform hover:scale-105">
              <MousePointerClick size={18} /> {t("Start the ride", "রাইড শুরু করুন")}
            </span>
            <span className="max-w-xs px-4 text-center text-xs opacity-70">
              {t("Loads a 3D map of Dhaka District. Best on a computer with a keyboard.", "ঢাকা জেলার একটি থ্রিডি ম্যাপ লোড হবে। কিবোর্ডসহ কম্পিউটারে সবচেয়ে ভালো চলে।")}
            </span>
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <button
          type="button"
          onClick={() => (started ? fullscreen() : start())}
          className="flex items-center gap-1.5 rounded-full border border-current/15 px-3.5 py-1.5 transition-colors hover:bg-current/10"
        >
          <Maximize2 size={14} /> {t("Full screen", "ফুল স্ক্রিন")}
        </button>
        <a
          href={SRC}
          target="_blank"
          rel="noopener"
          className="flex items-center gap-1.5 rounded-full border border-current/15 px-3.5 py-1.5 transition-colors hover:bg-current/10"
        >
          <ExternalLink size={14} /> {t("Open in a new tab", "নতুন ট্যাবে খুলুন")}
        </a>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed opacity-55">
        {t(
          "Map data © OpenStreetMap contributors (ODbL). Building heights estimated from Google Open Buildings 2.5D Temporal (ODbL; contains modified Copernicus Sentinel data).",
          "ম্যাপ ডেটা © OpenStreetMap contributors (ODbL)। ভবনের উচ্চতা Google Open Buildings 2.5D Temporal থেকে আনুমানিক (ODbL; পরিবর্তিত Copernicus Sentinel ডেটা রয়েছে)।"
        )}
      </p>
    </div>
  );
}
