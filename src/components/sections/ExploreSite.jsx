import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Briefcase, GraduationCap, Bus, Star, LayoutGrid, Send, Compass, MapPin } from "lucide-react";
import SectionTitle from "../ui/SectionTitle";
import { projects } from "../../data/projects";
import { experience } from "../../data/profile";
import { education } from "../../data/content";
import { quranVerses, watchedCount, gamesCount, placesVisited, favoritePlaces } from "virtual:home-summary";
import { otherFeatures } from "../../data/others";
import { ALL_LINKS } from "../../data/socials";
import { games as arcadeGames } from "../../data/games";
import { useT, toBnDigits as bn } from "../../i18n";

// Live numbers and lists, read from the data — they stay right as content changes.
const lastJobs = experience.slice(0, 2);
// Home-page project list: order and short names chosen by hand (ids from db/projects.json).
const HOME_PROJECTS = [
  ["mcp-ad-platforms"],
  ["mnext", "Media Management", "মিডিয়া ম্যানেজমেন্ট"],
  ["reserveit", "Space Management", "স্পেস ম্যানেজমেন্ট"],
  ["mojut", "Dealer Management", "ডিলার ম্যানেজমেন্ট"],
  ["rems", "Requisition & Expense Management", "রিকুইজিশন ও খরচ ম্যানেজমেন্ট"],
];
const featured = HOME_PROJECTS.map(([id, title, titleBn]) => {
  const p = projects.find((x) => x.id === id);
  return p && (title ? { ...p, title, titleBn } : p);
}).filter(Boolean);

// ---------- small building blocks ----------
const Panel = ({ children, className = "" }) => (
  <div className={`relative z-10 rounded-2xl border border-current/10 bg-current/[0.03] ${className}`}>{children}</div>
);

function Jobs() {
  const t = useT();
  return (
    <Panel className="mt-5 p-3">
      <ol className="relative space-y-3 border-l border-dashed border-current/20 pl-4">
        {lastJobs.map((j, i) => (
          <li key={j.id} className="relative">
            <span
              className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-[var(--color-paper)] dark:ring-[var(--color-ink)]"
              style={{ background: i === 0 ? "var(--color-violet)" : "color-mix(in srgb, currentColor 35%, transparent)" }}
            />
            <p className="font-mono text-[10px] uppercase tracking-wider opacity-50">{i === 0 ? `${t("Now", "এখন")} · ${t.tr(j, "period")}` : t.tr(j, "period")}</p>
            <p className="text-sm font-semibold leading-snug">{t.tr(j, "role")}</p>
            <p className="text-xs opacity-60">{j.org}</p>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function FeaturedProjects() {
  const t = useT();
  return (
    <Panel className="mt-3 hidden lg:block">
      <ul className="divide-y divide-current/10">
        {featured.map((p) => (
          <li key={p.id}>
            <Link to="/career#projects" className="flex items-center justify-between gap-3 px-3 py-2 text-sm transition-colors hover:bg-current/5">
              <span className="min-w-0 truncate"><span className="font-medium">{t.tr(p, "title")}</span> <span className="text-xs opacity-50">· {t.tr(p, "category")}</span></span>
              <ArrowUpRight size={14} className="shrink-0 opacity-50" />
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Degrees() {
  const t = useT();
  return (
    <div className="relative z-10 mt-4 grid gap-2 sm:grid-cols-2">
      {education.map((e) => (
        <Panel key={e.id} className="flex items-center gap-3 p-3">
          {e.grade && (
            <span
              className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full font-display text-sm font-bold"
              style={{ background: `conic-gradient(var(--color-amber) ${(e.grade.cgpa / e.grade.outOf) * 360}deg, color-mix(in srgb, currentColor 10%, transparent) 0)` }}
              title={`CGPA ${e.grade.cgpa} / ${e.grade.outOf}`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-paper)] text-[11px] dark:bg-[var(--color-ink-soft)]">{e.grade.cgpa}</span>
            </span>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold leading-snug">{t.tr(e, "short") || t.tr(e, "degree")}</p>
            <p className="line-clamp-2 text-xs opacity-60">{t.tr(e, "institution")}</p>
            <p className="font-mono text-[10px] opacity-50">{t.tr(e, "period")}</p>
          </div>
        </Panel>
      ))}
    </div>
  );
}

function FavoritePlaces() {
  const t = useT();
  return (
    <div className="relative z-10 mt-3 flex flex-wrap gap-1.5">
      {favoritePlaces.map((d) => (
        <span key={d.id} className="inline-flex items-center gap-1 rounded-full bg-current/5 px-2 py-0.5 text-[11px]">
          <Star size={10} fill="#e0a100" color="#e0a100" /> {t.tr(d, "name")}
        </span>
      ))}
    </div>
  );
}

// A Qur'an verse from the Faith page. Starts on the first verse (same as the
// pre-rendered HTML), then rotates every 8 seconds.
function RotatingVerse() {
  const tr = useT();
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % quranVerses.length), 8000);
    return () => clearInterval(t);
  }, []);
  const v = quranVerses[i];
  return (
    <div className="relative z-10 mt-3 min-h-[96px]">
      <AnimatePresence mode="wait">
        <motion.figure key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.4 }}>
          <p dir="rtl" lang="ar" className="text-right font-display text-lg leading-relaxed">{v.arabic}</p>
          <blockquote className="mt-1 text-sm italic opacity-80">“{tr.lang === "bn" && v.bnMeaning ? v.bnMeaning : v.translation}”</blockquote>
          <figcaption className="mt-1 font-mono text-[10px] opacity-50">{tr.tr(v, "reference")}</figcaption>
        </motion.figure>
      </AnimatePresence>
    </div>
  );
}

function ToolLinks() {
  const t = useT();
  return (
    <div className="relative z-10 mt-4 flex flex-wrap gap-2">
      {otherFeatures.slice(0, 4).map((f) => (
        <Link
          key={f.path}
          to={f.path}
          className="rounded-full border border-current/15 bg-current/5 px-3 py-1 text-xs font-medium transition-colors hover:border-transparent hover:bg-[var(--color-amber)] hover:text-[var(--color-ink)]"
        >
          {t.tr(f, "title")}
        </Link>
      ))}
    </div>
  );
}

// Email + GitHub / LinkedIn / Facebook chips on the Contact tile.
function ContactLinks() {
  const t = useT();
  return (
    <div className="relative z-10 mt-4 flex flex-wrap gap-2">
      {ALL_LINKS.map(({ id, icon: Icon, href, label, labelBn, brand }) => (
        <a
          key={id}
          href={href}
          target={id === "email" ? undefined : "_blank"}
          rel="noreferrer"
          className="group/chip flex items-center gap-1.5 rounded-full border border-current/15 bg-current/5 px-3 py-1 text-xs font-medium transition-colors hover:border-current/30 hover:bg-current/10"
        >
          <Icon size={13} className="transition-colors group-hover/chip:text-(--brand)" style={{ "--brand": brand }} />
          {t(label, labelBn)}
        </a>
      ))}
    </div>
  );
}

function CareerLinks() {
  const t = useT();
  const links = [
    [t("Journey timeline", "যাত্রার টাইমলাইন"), "/career#journey"],
    [t("Skills", "Skills"), "/career#skills"],
    [t("Projects", "Projects"), "/career#projects"],
  ];
  return (
    <div className="relative z-10 mt-4 flex flex-wrap gap-2">
      {links.map(([label, to]) => (
        <Link
          key={to}
          to={to}
          className="rounded-full border border-current/15 bg-current/5 px-3 py-1 text-xs font-medium transition-colors hover:border-transparent hover:bg-[var(--color-amber)] hover:text-[var(--color-ink)]"
        >
          {label}
        </Link>
      ))}
    </div>
  );
}

// Bento layout on large screens (4 columns × 3 rows):
//   Career 2×2 | Education 2×1
//              | Pastimes 1×1 | Faith 1×1
//   Extras 2×1 | Contact 2×1
const CARDS = [
  {
    to: "/career", title: "Career", titleBn: "ক্যারিয়ার", icon: Briefcase, color: "var(--tx-violet)", span: "sm:col-span-2 lg:row-span-2", big: true,
    desc: "The whole story — a git-branch timeline from university to senior developer, the stack I work with, and the projects I've delivered.",
    descBn: "পুরো গল্পটা এক জায়গায় — বিশ্ববিদ্যালয় থেকে সিনিয়র Developer হওয়া পর্যন্ত git-branch টাইমলাইন, যে Stack নিয়ে কাজ করি, আর যেসব Projects শিপ করেছি।",
    stat: `${projects.length} projects`,
    statBn: `${bn(projects.length)}টি Projects`,
    extra: <><CareerLinks /><Jobs /><FeaturedProjects /></>,
  },
  {
    to: "/education", title: "Education", titleBn: "পড়াশোনা", icon: GraduationCap, color: "var(--tx-amber)", span: "sm:col-span-2",
    desc: "Engineering first, then the business of information systems.",
    descBn: "আগে ইঞ্জিনিয়ারিং, তারপর ইনফরমেশন সিস্টেমসের ব্যবসায়িক দিক।",
    stat: `${education.length} degrees`,
    statBn: `${bn(education.length)}টি ডিগ্রি`,
    extra: <Degrees />,
  },
  {
    to: "/pastimes", title: "Pastimes", titleBn: "অবসরে", icon: Bus, color: "var(--tx-coral)", span: "",
    desc: "Travel, films, anime, Bengali classics and games. My favourite places:",
    descBn: "ভ্রমণ, সিনেমা, অ্যানিমে, বাংলা ক্লাসিক আর গেমস। আমার প্রিয় জায়গাগুলো:",
    stat: `${placesVisited} places · ${watchedCount} titles · ${gamesCount} games`,
    statBn: `${bn(placesVisited)}টি জায়গা · ${bn(watchedCount)}টি টাইটেল · ${bn(gamesCount)}টি গেম`,
    extra: <FavoritePlaces />,
  },
  {
    to: "/faith", title: "Faith", titleBn: "বিশ্বাস", icon: Star, color: "var(--tx-teal)", span: "",
    desc: "Prayer times, the 99 Names, duas — and verses like this:",
    descBn: "নামাজের সময়, আল্লাহর ৯৯ নাম, দোয়া — আর এমন সব আয়াত:",
    stat: "Daily reminders",
    statBn: "প্রতিদিনের স্মরণ",
    extra: <RotatingVerse />,
  },
  {
    to: "/extras", title: "Extras", titleBn: "এক্সট্রা", icon: LayoutGrid, color: "var(--tx-teal)", span: "sm:col-span-2",
    desc: "Free tools I built for everyday life in Bangladesh — and a few games for a coffee break.",
    descBn: "বাংলাদেশের দৈনন্দিন জীবনের জন্য আমার বানানো ফ্রি টুলস — আর কফি ব্রেকের জন্য কয়েকটা গেম।",
    stat: `${otherFeatures.length} tools · ${arcadeGames.length} games`,
    statBn: `${bn(otherFeatures.length)}টি টুল · ${bn(arcadeGames.length)}টি গেম`,
    extra: <ToolLinks />,
  },
  {
    to: "/contact", title: "Contact", titleBn: "যোগাযোগ", icon: Send, color: "var(--tx-amber)", span: "sm:col-span-2",
    desc: "Have a project, a role or just an idea? I usually reply within a day.",
    descBn: "কোনো প্রজেক্ট, চাকরির সুযোগ বা শুধু একটা আইডিয়া আছে? সাধারণত এক দিনের মধ্যেই উত্তর দিই।",
    stat: "Let's talk",
    statBn: "চলুন কথা বলি",
    extra: <ContactLinks />,
  },
];

function Card({ c, i }) {
  const t = useT();
  const navigate = useNavigate();
  // Whole card is clickable; inner links/buttons keep their own targets.
  const onCardClick = (e) => {
    if (e.defaultPrevented || e.target.closest("a, button")) return;
    if (window.getSelection()?.toString()) return; // keep text selection usable
    navigate(c.to);
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: i * 0.06 }}
      className={`group relative min-w-0 ${c.span}`}
    >
      <div onClick={onCardClick} className="glass relative flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border-current/10 p-5 transition-transform duration-300 group-hover:-translate-y-1 sm:p-6">
        {/* soft colour glow that grows on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-25 blur-3xl transition-all duration-500 group-hover:scale-150 group-hover:opacity-40"
          style={{ background: c.color }}
        />

        <div className="relative flex items-start justify-between gap-3">
          <span
            className={`flex shrink-0 items-center justify-center rounded-2xl ${c.big ? "h-14 w-14" : "h-11 w-11"}`}
            style={{ background: `color-mix(in srgb, ${c.color} 18%, transparent)` }}
          >
            <c.icon size={c.big ? 24 : 19} style={{ color: c.color }} />
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-current/15 transition-all duration-300 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-[var(--color-amber)] group-hover:text-[var(--color-ink)]">
            <ArrowUpRight size={16} />
          </span>
        </div>

        <h3 className={`mt-4 font-display font-semibold ${c.big ? "text-3xl" : "text-xl"}`}>
          {/* the whole card is clickable via this link's ::after overlay */}
          <Link to={c.to} className="after:absolute after:inset-0 after:content-['']">{t.tr(c, "title")}</Link>
        </h3>
        <p className={`relative mt-2 opacity-70 ${c.big ? "text-base" : "text-sm"}`}>{t.tr(c, "desc")}</p>

        {c.extra}

        <p className="relative mt-auto flex items-center gap-1.5 pt-5 font-mono text-[11px] uppercase tracking-wider" style={{ color: c.color }}>
          {c.to === "/pastimes" && <MapPin size={11} />}
          {t.tr(c, "stat")}
        </p>
      </div>
    </motion.div>
  );
}

export default function ExploreSite() {
  const t = useT();
  return (
    <section className="relative px-5 py-24 md:px-8">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          eyebrow={<span className="inline-flex items-center gap-1.5"><Compass size={12} /> {t("Explore", "ঘুরে দেখুন")}</span>}
          title={t("Find your way around", "কোথায় কী আছে, খুঁজে নিন")}
          subtitle={t("Everything on this site, one tap away.", "এই সাইটের সবকিছু, মাত্র এক ট্যাপ দূরে।")}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map((c, i) => <Card key={c.to} c={c} i={i} />)}
        </div>
      </div>
    </section>
  );
}
