import { useMemo, useState } from "react";
import SEO from "../components/ui/SEO";
import PageHero from "../components/ui/PageHero";
import SectionTitle from "../components/ui/SectionTitle";
import JourneyGitGraph from "../components/ui/JourneyGitGraph";
import ProjectCard from "../components/ui/ProjectCard";
import CompactSkills from "../components/ui/CompactSkills";
import WorkPrinciples from "../components/ui/WorkPrinciples";
import Tag from "../components/ui/Tag";
import { journey } from "../data/journey";
import { projects, workPrinciples } from "../data/projects";
import { useT } from "../i18n";

// Filter tabs come from the categories actually used in db/projects.json.
const CATEGORIES = ["All", ...new Set(projects.map((p) => p.category))];
// Bangla label for each category, taken from the first project that has it.
const CATEGORY_BN = Object.fromEntries(
  [...projects].reverse().map((p) => [p.category, p.categoryBn]).filter(([, bn]) => bn)
);

// Career = the journey timeline first, then everything about the work.
// Old /journey and /works URLs redirect here.
export default function Career() {
  const t = useT();
  const [filter, setFilter] = useState("All");
  const filtered = useMemo(
    () => (filter === "All" ? projects : projects.filter((p) => p.category === filter)),
    [filter]
  );

  return (
    <>
      <SEO
        title={t("Career", "ক্যারিয়ার")}
        description={t(
          "S. M. Mehedi's career — a git-branch timeline from university in Dhaka to senior software development at AML Media Group, plus skills, projects and work principles.",
          "এস. এম. মেহেদীর ক্যারিয়ার — ঢাকার বিশ্ববিদ্যালয় থেকে AML Media Group-এ সিনিয়র সফটওয়্যার ডেভেলপমেন্ট পর্যন্ত git-branch টাইমলাইন, সঙ্গে Skills, Projects আর কাজের নীতি।"
        )}
      />
      <PageHero
        eyebrow={t("Career", "ক্যারিয়ার")}
        title={t("From lecture halls to production deploys", "লেকচার হল থেকে production deploy পর্যন্ত")}
        subtitle={t(
          "The journey so far, then the principles, skills and projects that came out of it.",
          "এখন পর্যন্ত পথচলার গল্প, তারপর সেই পথ থেকে পাওয়া কাজের নীতি, Skills আর Projects।"
        )}
        theme="coding"
      />

      <section id="journey" className="scroll-mt-24 px-5 pb-16 md:px-8">
        <div className="mx-auto max-w-4xl">
          <SectionTitle
            eyebrow={t("01 — Journey", "০১ — পথচলা")}
            title={t("The whole timeline", "পুরো টাইমলাইন")}
            subtitle={t(
              "University, work and everything in between — overlapping chapters (like a Master's alongside a full-time job) run side by side in matching colours.",
              "বিশ্ববিদ্যালয়, চাকরি আর মাঝের সবকিছু — একই সময়ে চলা অধ্যায়গুলো (যেমন ফুল-টাইম চাকরির পাশাপাশি মাস্টার্স) মিলিয়ে রাঙানো রঙে পাশাপাশি চলে।"
            )}
          />
          <JourneyGitGraph events={journey} />
        </div>
      </section>

      <section id="principles" className="scroll-mt-24 px-5 pb-16 md:px-8">
        <div className="mx-auto max-w-6xl">
          <SectionTitle
            eyebrow={t("02 — How I work", "০২ — যেভাবে কাজ করি")}
            title={t("The thread through everything I build", "যে সুতোয় গাঁথা আমার সব কাজ")}
            subtitle={t(
              "Five habits that hold every project together, one knot at a time.",
              "পাঁচটি অভ্যাস, যা প্রতিটি প্রজেক্টকে একসঙ্গে বেঁধে রাখে — এক এক করে গিঁট দিয়ে।"
            )}
            align="center"
          />
          <WorkPrinciples principles={workPrinciples} />
        </div>
      </section>

      <section id="skills" className="scroll-mt-24 px-5 pb-16 md:px-8">
        <div className="mx-auto max-w-6xl">
          <SectionTitle
            eyebrow={t("03 — Skills", "০৩ — Skills")}
            title={t("My periodic table of tools", "আমার টুলসের পর্যায় সারণি")}
            subtitle={t(
              "Strongest in React and TypeScript front ends, backed by Node.js and .NET Core APIs — and always ready to pick up whatever the problem needs next.",
              "React ও TypeScript-এর Frontend-এ সবচেয়ে দক্ষ, পেছনে Node.js আর .NET Core API — আর সমস্যা যা চায়, সেটা শিখে নিতে সবসময় তৈরি।"
            )}
          />
          <CompactSkills />
        </div>
      </section>

      <section id="projects" className="scroll-mt-24 px-5 pb-28 md:px-8">
        <div className="mx-auto max-w-6xl">
          <SectionTitle
            eyebrow={t("04 — Projects", "০৪ — Projects")}
            title={t("Projects, products & experiments", "Projects, প্রোডাক্ট আর এক্সপেরিমেন্ট")}
            subtitle={t(
              "Enterprise applications in daily use, an AI integration for media teams, and a commercial platform running a live business.",
              "প্রতিদিন ব্যবহৃত এন্টারপ্রাইজ অ্যাপ্লিকেশন, মিডিয়া টিমের জন্য একটি AI ইন্টিগ্রেশন, আর একটি কমার্শিয়াল প্ল্যাটফর্ম যা দিয়ে আসল ব্যবসা চলছে।"
            )}
          />
          <div className="mb-10 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <Tag key={c} active={filter === c} onClick={() => setFilter(c)}>
                {c === "All" ? t("All", "সব") : t(c, CATEGORY_BN[c])}
              </Tag>
            ))}
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {filtered.map((p, i) => (
              <ProjectCard key={p.id} project={p} index={i} />
            ))}
          </div>
        </div>
      </section>

    </>
  );
}
