import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDown, Download, Plane, Gamepad2, PartyPopper } from "lucide-react";
import { Link } from "react-router-dom";
import { createPortal } from "react-dom";
import Modal from "../ui/Modal";
import { profile } from "../../data/profile";
import { ALL_LINKS } from "../../data/socials";
import portrait from "../../assets/profile.webp";
import Doodles from "../ui/Doodles";
import AnimatedButton from "../ui/AnimatedButton";
import CoffeeMug from "../ui/CoffeeMug";
import { MottoDisc } from "../ui/ProfilePortrait";
import { useT } from "../../i18n";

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

function useTypewriter(words, speed = 55, pause = 1400) {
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

const CODE_LINES = [
  { indent: 0, text: "const engineer = {" },
  { indent: 1, text: "name: 'Mehedi'," },
  { indent: 1, text: "stack: ['React', 'Node', 'ASP.NET']," },
  { indent: 1, text: "loves: ['coffee', 'mountains', 'sea']," },
  { indent: 1, text: "goal: 'AI-powered full stack engineer'," },
  { indent: 0, text: "};" },
];

export default function Hero() {
  const t = useT();
  const typed = useTypewriter(t.lang === "bn" ? ROLES_BN : ROLES);

  return (
    <section className="relative flex min-h-screen items-center overflow-hidden pt-24 pb-12">
      <Doodles theme="coding" />

      {/* ambient blobs */}
      <div
        className="animate-blob absolute -top-24 -left-24 h-80 w-80 opacity-30 blur-3xl"
        style={{ background: "var(--color-amber)" }}
      />
      <div
        className="animate-blob absolute -bottom-24 -right-16 h-96 w-96 opacity-20 blur-3xl"
        style={{ background: "var(--color-teal)", animationDelay: "3s" }}
      />

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-5 md:px-8 lg:grid-cols-2">
        {/* Left: intro */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <p className="font-mono text-sm tracking-wide opacity-60">{t("Hi, I'm", "হাই, আমি")}</p>
          <h1 className="mt-2 font-display text-5xl font-bold leading-[1.05] sm:text-6xl md:text-7xl">
            {t.tr(profile, "name")}
            <span className="block text-gradient">{t("builds software", "এমন সফটওয়্যার বানায়")}</span>
            {t("that makes work easier.", "যা কাজকে সহজ করে।")}
          </h1>
          <div className="mt-5 h-8 font-mono text-lg opacity-75">
            {typed}
            <span className="animate-blink" style={{ color: "var(--tx-amber)" }}>|</span>
          </div>
          <p className="mt-5 max-w-lg text-base opacity-70">{t.tr(profile, "tagline")}</p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <AnimatedButton as={Link} to="/career#projects">
              {t("See my work", "আমার কাজ দেখুন")}
            </AnimatedButton>
            {profile.resumeUrl && (
              <AnimatedButton as="a" href={profile.resumeUrl} target="_blank" rel="noreferrer" variant="outline">
                <Download size={15} /> {t("Resume", "রিজিউমে")}
              </AnimatedButton>
            )}
          </div>

          <div className="mt-9 flex items-center gap-4">
            {ALL_LINKS.map(({ id, icon: Icon, href, label, labelBn }) => (
              <a key={id} href={href} target={id === "email" ? undefined : "_blank"} rel="noreferrer" aria-label={t(label, labelBn)} className="opacity-70 hover:opacity-100">
                <Icon size={20} />
              </a>
            ))}
          </div>
        </motion.div>

        {/* Right: photo with the cards and badges orbiting around it */}
        <HeroOrbit />
      </div>

      <motion.a
        href="#about"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 opacity-50 lg:block"
        aria-label={t("Scroll down", "নিচে স্ক্রল করুন")}
      >
        <ArrowDown size={20} />
      </motion.a>
    </section>
  );
}

// Ticket "notch" — mimics a punched hole by matching the page background,
// so the perforation line looks like it cuts through the card.
function TicketNotch({ side }) {
  const pos = side === "left" ? "-left-2" : "-right-2";
  return (
    <>
      <span
        className={`dark:hidden absolute ${pos} top-1/2 h-4 w-4 -translate-y-1/2 rounded-full`}
        style={{ background: "var(--color-paper)" }}
      />
      <span
        className={`hidden dark:block absolute ${pos} top-1/2 h-4 w-4 -translate-y-1/2 rounded-full`}
        style={{ background: "var(--color-ink)" }}
      />
    </>
  );
}

function FunCard() {
  const t = useT();
  const items = t.lang === "bn"
    ? ["কফি আড্ডা", "Pair programming", "Co-op গেম নাইট", "ট্রিপ প্ল্যানিংয়ের গল্প"]
    : ["Coffee chats", "Pair programming", "Co-op game nights", "Trip planning talk"];
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotate: 5 }}
      animate={{ opacity: 1, y: 0, rotate: 5 }}
      whileHover={{ rotate: 0, scale: 1.03 }}
      transition={{ duration: 0.8, delay: 0.65 }}
      className="glass relative w-52 shrink-0 overflow-visible rounded-t-2xl pb-3.5 shadow-2xl"
      style={{
        clipPath:
          "polygon(0 0, 100% 0, 100% 90%, 93% 100%, 86% 88%, 79% 100%, 72% 88%, 65% 100%, 58% 88%, 51% 100%, 44% 88%, 37% 100%, 30% 88%, 23% 100%, 16% 88%, 9% 100%, 2% 88%, 0 96%)",
        border: "2px dashed color-mix(in srgb, var(--color-coral) 65%, transparent)",
      }}
    >
      {/* colored wash so the torn edge actually reads as a tear */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
        style={{ background: "linear-gradient(to top, color-mix(in srgb, var(--color-coral) 30%, transparent), transparent)" }}
      />
      <div className="relative p-3.5 pb-2.5">
        <div className="flex items-center gap-2">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full"
            style={{ background: "color-mix(in srgb, var(--color-coral) 22%, transparent)" }}
          >
            <PartyPopper size={15} style={{ color: "var(--tx-coral)" }} />
          </span>
          <div>
            <p className="font-display text-sm font-semibold">{t("Open for fun", "মজার জন্য সবসময় রাজি")}</p>
            <p className="text-[9px] font-mono uppercase tracking-wider opacity-45">{t("Admit one · No expiry", "একজনের প্রবেশ · মেয়াদ নেই")}</p>
          </div>
        </div>
      </div>

      <div className="relative border-t border-dashed border-current/25">
        <TicketNotch side="left" />
        <TicketNotch side="right" />
      </div>

      <ul className="space-y-1 px-3.5 pt-2.5">
        {items.map((it) => (
          <li key={it} className="flex items-center gap-2 text-[11px] opacity-65">
            <span className="h-1 w-1 rounded-full" style={{ background: "var(--color-coral)" }} />
            {it}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

function VisitingCard() {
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
      className="glass relative w-56 shrink-0 rounded-2xl p-4 shadow-2xl"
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
        <span aria-hidden="true" className="pointer-events-none absolute -top-8 right-1 flex items-start gap-0.5 font-mono text-xs italic text-(--tx-teal)">
          {t("tap image to zoom", "tap image to zoom")}
          <svg width="22" height="26" viewBox="0 0 22 26" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" className="mt-1.5">
            <path d="M2 2 C 14 2, 18 10, 16 22" />
            <path d="M12.5 18.5 L16 22.5 L19 18" />
          </svg>
        </span>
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

function CodeCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, rotate: -2 }}
      animate={{ opacity: 1, y: 0, rotate: -2 }}
      whileHover={{ rotate: 0, scale: 1.03 }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="glass w-64 shrink-0 rounded-2xl p-3.5 shadow-2xl"
    >
      <div className="mb-2 flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
        <span className="ml-2 font-mono text-[10px] opacity-50">profile.ts</span>
      </div>
      <div className="space-y-0.5 font-mono text-[11px] leading-relaxed">
        {CODE_LINES.map((line, i) => (
          <motion.p key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 + i * 0.15 }} style={{ paddingLeft: line.indent * 14 }}>
            <span style={{ color: line.indent ? "var(--tx-teal)" : "var(--tx-amber)" }}>{line.text}</span>
          </motion.p>
        ))}
      </div>
    </motion.div>
  );
}

function PassCard() {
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

const BADGES = [
  {
    id: "mug",
    el: (
      <span className="glass flex h-16 w-16 items-center justify-center rounded-full shadow-xl">
        <CoffeeMug size={36} />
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
function Ring({ radius, dir, duration, offset = 0, items, z }) {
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

function Portrait({ size }) {
  const t = useT();
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8 }}
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full p-1.5 shadow-2xl"
      style={{ width: size, height: size, background: "conic-gradient(from 200deg, var(--color-amber), var(--color-teal), var(--color-violet), var(--color-amber))" }}
    >
      <img
        src={portrait}
        alt={t("S. M. Mehedi", "এস. এম. মেহেদী")}
        width={size}
        height={size}
        fetchPriority="high"
        className="h-full w-full rounded-full border-4 border-[var(--color-paper)] object-cover object-top dark:border-[var(--color-ink)]"
        style={{ background: "var(--color-amber)" }}
      />
    </motion.div>
  );
}

const OrbitPath = ({ radius }) => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-current/15"
    style={{ width: radius * 2, height: radius * 2 }}
  />
);

function HeroOrbit() {
  const cards = [
    { id: "code", el: <CodeCard /> },
    { id: "pass", el: <PassCard /> },
    { id: "fun", el: <FunCard /> },
    { id: "biz", el: <VisitingCard /> },
  ];
  return (
    <>
      {/* Desktop: full orbit — cards on the outer ring, badges on the inner ring */}
      <div className="hidden h-[490px] items-center justify-center lg:flex xl:h-[600px]">
        <div className="orbit-host relative h-[600px] w-[600px] shrink-0 scale-[0.8] xl:scale-100">
          <OrbitPath radius={120} />
          <OrbitPath radius={228} />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 scale-[0.72]"><MottoDisc /></div>
          <Ring radius={120} dir="ccw" duration={60} offset={20} items={BADGES} z={10} />
          <Ring radius={228} dir="cw" duration={110} offset={225} items={cards} z={20} />
        </div>
      </div>

      {/* Mobile / tablet: photo with the badge orbit, then the cards in a swipe row */}
      <div className="lg:hidden">
        <div className="orbit-host relative mx-auto h-[290px] w-[290px]">
          <OrbitPath radius={112} />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 scale-[0.72]"><MottoDisc /></div>
          <Ring radius={112} dir="ccw" duration={50} offset={20} items={BADGES} z={10} />
        </div>
        <div className="no-scrollbar -mx-5 mt-6 flex snap-x snap-mandatory items-start gap-5 overflow-x-auto px-6 py-4">
          {[cards[3], cards[0], cards[1], cards[2]].map((c) => (
            <div key={c.id} className="snap-center">{c.el}</div>
          ))}
        </div>
      </div>
    </>
  );
}
