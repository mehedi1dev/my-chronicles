import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Download, Plane, Gamepad2 } from "lucide-react";
import { Link } from "react-router-dom";
import { createPortal } from "react-dom";
import Modal from "../ui/Modal";
import { profile } from "../../data/profile";
import { ALL_LINKS } from "../../data/socials";
import portrait from "../../assets/profile.webp";
import AnimatedButton from "../ui/AnimatedButton";
import CoffeeMug from "../ui/CoffeeMug";
import { useT } from "../../i18n";

// Shared building blocks of the home hero (used by every layout in HeroVariants.jsx).

// Typewriter lines — kept stack-agnostic on purpose: tools change, adaptability doesn't.
const ROLES = [
  "Full Stack Developer",
  "Market-Ready Developer",
  "Built for the AI Era",
  "Any Stack. Any Problem.",
  "AI & Computer Vision Explorer",
  "Coffee-Powered Coder",
];

const ROLES_BN = [
  "Full Stack Developer",
  "ইন্ডাস্ট্রির জন্য তৈরি Developer",
  "AI যুগের জন্য প্রস্তুত",
  "যেকোনো Stack, যেকোনো সমস্যা।",
  "AI ও Computer Vision-এর অভিযাত্রী",
  "কফি-চালিত কোডার",
];

export function useTypewriter(words, speed = 55, pause = 1400) {
  const [text, setText] = useState("");
  const [wordIndex, setWordIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIndex % words.length];
    let timeout;
    if (!deleting && text.length < current.length) {
      timeout = setTimeout(() => setText(current.slice(0, text.length + 1)), speed);
    } else if (!deleting && text.length === current.length) {
      timeout = setTimeout(() => setDeleting(true), pause);
    } else if (deleting && text.length > 0) {
      timeout = setTimeout(() => setText(current.slice(0, text.length - 1)), speed / 1.6);
    } else {
      setDeleting(false);
      setWordIndex((i) => i + 1);
    }
    return () => clearTimeout(timeout);
  }, [text, deleting, wordIndex, words, speed, pause]);

  return text;
}

export function VisitingCard() {
  const t = useT();
  const [zoom, setZoom] = useState(false);
  return (
    <>
    {zoom && createPortal(
      <Modal open onClose={() => setZoom(false)}>
        <img src={portrait} alt={t("S. M. Mehedi", "এস. এম. মেহেদী")} className="mx-auto max-h-[75vh] w-full rounded-2xl object-contain" style={{ background: "var(--color-amber)" }} />
      </Modal>,
      document.body
    )}
    <motion.div
      initial={{ opacity: 0, y: 30, rotate: -4 }}
      animate={{ opacity: 1, y: 0, rotate: -4 }}
      whileHover={{ rotate: 0, scale: 1.03 }}
      transition={{ duration: 0.8, delay: 0.55 }}
      className="glass relative w-56 max-[360px]:w-52 shrink-0 rounded-2xl p-4 shadow-2xl"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-display text-base font-semibold">{t.tr(profile, "name")}</p>
          <p className="mt-0.5 text-[11px] leading-snug opacity-55">{profile.fullTitle}</p>
        </div>
        <button type="button" onClick={() => setZoom(true)} aria-label={t("Enlarge photo", "ছবি বড় করে দেখুন")} className="shrink-0 cursor-zoom-in rounded-full transition-transform hover:scale-110">
          <img
          src={portrait}
          alt={t("S. M. Mehedi", "এস. এম. মেহেদী")}
          width={40}
          height={40}
          className="h-10 w-10 shrink-0 rounded-full object-cover object-top"
          style={{ background: "var(--color-amber)" }}
        />
        </button>
        {/* tiny hint: thin curved arrow pointing at the photo */}
        {/* text sits above the card; the arrow curves down and ends on the photo (top-right of the card) */}
        <span aria-hidden="true" className="pointer-events-none absolute -top-7 right-[58px] whitespace-nowrap font-mono text-xs italic text-(--tx-teal)">
          {t("tap image to zoom", "tap image to zoom")}
        </span>
        <svg aria-hidden="true" width="30" height="44" viewBox="0 0 30 44" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute -top-[19px] right-[32px] text-(--tx-teal)">
          <path d="M2 2 C 18 2, 27 14, 26 39" />
          <path d="M22 35 L26 40 L29.5 35" />
        </svg>
      </div>
      <div className="mt-2.5 border-t border-dashed border-current/20 pt-2.5">
        {profile.email ? (
          <a href={`mailto:${profile.email}`} className="block truncate text-[11px] opacity-60 hover:opacity-100">
            {profile.email}
          </a>
        ) : (
          <p className="truncate text-[11px] opacity-60">{t.tr(profile, "location")}</p>
        )}
        <div className="mt-2 flex items-center gap-1.5">
          {ALL_LINKS.map(({ id, icon: Icon, href, label, labelBn, brand }) => (
            <a
              key={id}
              href={href}
              target={id === "email" ? undefined : "_blank"}
              rel="noreferrer"
              aria-label={t(label, labelBn)}
              title={t(label, labelBn)}
              className="-m-1 inline-flex h-7 w-7 items-center justify-center opacity-60 transition hover:text-(--brand) hover:opacity-100"
              style={{ "--brand": brand }}
            >
              <Icon size={14} />
            </a>
          ))}
        </div>
      </div>
    </motion.div>
    </>
  );
}

// ---------- Orbit: photo in the centre, cards on the outer ring, badges on the inner ring ----------

export function PassCard() {
  const t = useT();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, rotate: 3 }}
      animate={{ opacity: 1, y: 0, rotate: 3 }}
      whileHover={{ rotate: 0, scale: 1.03 }}
      transition={{ duration: 0.8, delay: 0.4 }}
      className="glass w-52 shrink-0 rounded-2xl p-4 shadow-2xl"
    >
      <p className="font-mono text-[10px] uppercase tracking-widest opacity-50">{t("Boarding Pass", "বোর্ডিং পাস")}</p>
      <div className="mt-2 flex items-center justify-between">
        <div>
          <p className="font-display text-lg font-semibold">DHK</p>
          <p className="text-[10px] opacity-50">{t("Home", "বাড়ি")}</p>
        </div>
        <span className="opacity-40">✈</span>
        <div className="text-right">
          <p className="font-display text-lg font-semibold">???</p>
          <p className="text-[10px] opacity-50">{t("Next stop", "পরের গন্তব্য")}</p>
        </div>
      </div>
      <div className="mt-2 flex justify-between border-t border-dashed border-current/20 pt-1.5 text-[10px] opacity-50">
        <span>{t("Seat: 4A", "সিট: 4A")}</span>
        <span>{t("Gate: Curiosity", "গেট: কৌতূহল")}</span>
      </div>
    </motion.div>
  );
}

export const BADGES = [
  {
    id: "mug",
    el: (
      <span className="glass flex h-11 w-11 items-center justify-center rounded-full shadow-lg">
        <CoffeeMug size={30} />
      </span>
    ),
  },
  {
    id: "plane",
    el: (
      <motion.span animate={{ rotate: [-8, 8, -8] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="glass flex h-11 w-11 items-center justify-center rounded-full shadow-lg">
        <Plane size={17} style={{ color: "var(--tx-teal)" }} />
      </motion.span>
    ),
  },
  {
    id: "game",
    el: (
      <motion.span animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }} className="glass flex h-11 w-11 items-center justify-center rounded-full shadow-lg">
        <Gamepad2 size={17} style={{ color: "var(--tx-violet)" }} />
      </motion.span>
    ),
  },
  {
    id: "code",
    el: (
      <span className="glass flex h-11 w-11 items-center justify-center rounded-full shadow-xl">
        <span className="font-mono text-xs font-bold" style={{ color: "var(--tx-teal)" }}>
          &lt;/&gt;<span className="animate-blink" style={{ color: "var(--tx-amber)" }}>|</span>
        </span>
      </span>
    ),
  },
];

// Places children evenly on a ring of the given radius. The ring spins; each child
// counter-spins so it stays upright. `dir` = "cw" | "ccw".
export function Ring({ radius, dir, duration, offset = 0, items, z }) {
  const spin = dir === "cw" ? "orbit-cw" : "orbit-ccw";
  const counter = dir === "cw" ? "orbit-ccw" : "orbit-cw";
  return (
    <div className={`pointer-events-none absolute inset-0 ${spin}`} style={{ "--orbit-dur": `${duration}s`, zIndex: z }}>
      {items.map((item, i) => {
        const a = offset + (360 / items.length) * i;
        return (
          <div key={item.id} className="absolute left-1/2 top-1/2" style={{ transform: `rotate(${a}deg) translateX(${radius}px) rotate(${-a}deg)` }}>
            <div className="-translate-x-1/2 -translate-y-1/2">
              <div className={`pointer-events-auto ${counter}`}>{item.el}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}


// Left-hand intro: greeting, headline, typed role, tagline, buttons, socials.
export function Intro({ center = false, big = false }) {
  const t = useT();
  const typed = useTypewriter(t.lang === "bn" ? ROLES_BN : ROLES);
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className={center ? "flex flex-col items-center text-center" : ""}>
      <p className="font-mono text-sm tracking-wide opacity-60">{t("Hi, I'm", "হাই, আমি")}</p>
      <h1 className={`mt-2 font-display font-bold leading-[1.05] ${big ? "text-5xl sm:text-7xl lg:text-8xl" : "text-5xl sm:text-6xl md:text-7xl"}`}>
        {t.tr(profile, "name")}
        <span className={big ? "text-gradient" : "block text-gradient"}>{big ? " " : ""}{t("builds software", "এমন সফটওয়্যার বানায়")}</span>
        {big ? <br /> : null}
        {t("that makes work easier.", "যা কাজকে সহজ করে।")}
      </h1>
      <div className="mt-5 h-8 font-mono text-lg opacity-75">
        {typed}
        <span className="animate-blink" style={{ color: "var(--tx-amber)" }}>|</span>
      </div>
      <p className={`mt-5 max-w-lg text-base opacity-70 ${center ? "mx-auto" : ""}`}>{t.tr(profile, "tagline")}</p>
      <div className={`mt-8 flex flex-wrap items-center gap-4 ${center ? "justify-center" : ""}`}>
        <AnimatedButton as={Link} to="/career#projects">{t("See my work", "আমার কাজ দেখুন")}</AnimatedButton>
        {profile.resumeUrl && (
          <AnimatedButton as="a" href={profile.resumeUrl} target="_blank" rel="noreferrer" variant="outline">
            <Download size={15} /> {t("Resume", "রিজিউমে")}
          </AnimatedButton>
        )}
      </div>
      <div className={`mt-9 flex items-center gap-4 ${center ? "justify-center" : ""}`}>
        {ALL_LINKS.map(({ id, icon: Icon, href, label, labelBn }) => (
          <a key={id} href={href} target={id === "email" ? undefined : "_blank"} rel="noreferrer" aria-label={t(label, labelBn)} className="opacity-70 hover:opacity-100">
            <Icon size={20} />
          </a>
        ))}
      </div>
    </motion.div>
  );
}
