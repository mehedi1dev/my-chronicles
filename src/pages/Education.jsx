import { motion } from "framer-motion";
import { GraduationCap, Award, Plus, Equal, Hammer, Lightbulb, Sparkles } from "lucide-react";
import SEO from "../components/ui/SEO";
import PageHero from "../components/ui/PageHero";
import SectionTitle from "../components/ui/SectionTitle";
import GlassCard from "../components/ui/GlassCard";
import { education, certifications, degreeBlend } from "../data/content";
import { useT } from "../i18n";

// CGPA shown as a progress ring.
function GradeRing({ grade, size = 64 }) {
  const t = useT();
  const pct = (grade.cgpa / grade.outOf) * 100;
  return (
    <div
      className="relative flex shrink-0 items-center justify-center rounded-full"
      style={{ width: size, height: size, background: `conic-gradient(var(--color-amber) ${pct}%, color-mix(in srgb, currentColor 10%, transparent) 0)` }}
      title={t(`CGPA ${grade.cgpa} out of ${grade.outOf}`, `CGPA ${t.num(grade.outOf)}-এর মধ্যে ${t.num(grade.cgpa)}`)}
    >
      <div className="flex flex-col items-center justify-center rounded-full bg-[var(--color-paper)] dark:bg-[var(--color-ink-soft)]" style={{ width: size - 12, height: size - 12 }}>
        <span className="font-display text-base font-bold leading-none">{t.num(grade.cgpa)}</span>
        <span className="font-mono text-[9px] opacity-50">/ {t.num(grade.outOf.toFixed(2))}</span>
      </div>
    </div>
  );
}

// Decorative two-circle overlap: CSE ∩ MIS = me.
function Venn({ left, right }) {
  const t = useT();
  return (
    <svg viewBox="0 0 320 170" className="mx-auto h-auto w-full max-w-sm" role="img" aria-label={t(`${left} and ${right} overlap`, `${left} আর ${right}-এর মিলনবিন্দু`)}>
      <defs>
        <linearGradient id="vennL" x1="0" x2="1"><stop offset="0" stopColor="var(--color-violet)" stopOpacity="0.35" /><stop offset="1" stopColor="var(--color-violet)" stopOpacity="0.15" /></linearGradient>
        <linearGradient id="vennR" x1="1" x2="0"><stop offset="0" stopColor="var(--color-teal)" stopOpacity="0.35" /><stop offset="1" stopColor="var(--color-teal)" stopOpacity="0.15" /></linearGradient>
      </defs>
      <motion.circle cx="120" cy="85" r="72" fill="url(#vennL)" stroke="var(--color-violet)" strokeWidth="1.5"
        initial={{ cx: 90 }} whileInView={{ cx: 120 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: "easeOut" }} />
      <motion.circle cx="200" cy="85" r="72" fill="url(#vennR)" stroke="var(--color-teal)" strokeWidth="1.5"
        initial={{ cx: 230 }} whileInView={{ cx: 200 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: "easeOut" }} />
      <text x="88" y="90" textAnchor="middle" className="fill-current font-display" fontSize="18" fontWeight="700">{left}</text>
      <text x="232" y="90" textAnchor="middle" className="fill-current font-display" fontSize="18" fontWeight="700">{right}</text>
      <text x="160" y="82" textAnchor="middle" fill="var(--color-amber)" fontSize="11" fontWeight="700">{t("ME", "আমি")}</text>
      <text x="160" y="97" textAnchor="middle" className="fill-current" fontSize="16">★</text>
    </svg>
  );
}

function BlendCard({ side, icon: Icon, color }) {
  const t = useT();
  return (
    <GlassCard className="h-full border-current/10 p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `color-mix(in srgb, ${color} 18%, transparent)` }}>
          <Icon size={18} style={{ color }} />
        </span>
        <div>
          <p className="font-display text-lg font-bold" style={{ color }}>{side.code}</p>
          <p className="text-[11px] opacity-55">{t.tr(side, "label")}</p>
        </div>
      </div>
      <p className="mt-4 font-display font-semibold">{t.tr(side, "question")}</p>
      <ul className="mt-2 space-y-1.5 text-sm opacity-75">
        {t.tr(side, "points").map((p) => (
          <li key={p} className="flex gap-2"><span style={{ color }}>▹</span>{p}</li>
        ))}
      </ul>
    </GlassCard>
  );
}

const Operator = ({ icon: Icon }) => (
  <div className="flex items-center justify-center">
    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-current/15 bg-current/5">
      <Icon size={18} />
    </span>
  </div>
);

export default function Education() {
  const t = useT();
  return (
    <>
      <SEO
        title={t("Education", "শিক্ষা")}
        description={t(
          "S. M. Mehedi's education — B.Sc. in Computer Science & Engineering (CGPA 3.95) and M.Sc. in Management Information Systems (CGPA 3.63), plus certifications.",
          "এস. এম. মেহেদীর শিক্ষাজীবন — কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং-এ B.Sc. (CGPA ৩.৯৫), ম্যানেজমেন্ট ইনফরমেশন সিস্টেমস-এ M.Sc. (CGPA ৩.৬৩) আর সার্টিফিকেশন।"
        )}
      />
      <PageHero
        eyebrow={t("Education", "শিক্ষা")}
        title={t("Formal study meets self-directed learning", "প্রাতিষ্ঠানিক পড়াশোনা আর নিজে নিজে শেখার মেলবন্ধন")}
        subtitle={t(
          "Two degrees, a few certifications, and a habit of learning whatever the next problem needs.",
          "দুটো ডিগ্রি, কয়েকটা সার্টিফিকেশন, আর পরের সমস্যাটা যা চায় সেটা শিখে নেওয়ার অভ্যাস।"
        )}
        theme="education"
      />

      <section className="px-5 py-16 md:px-8">
        <div className="mx-auto max-w-3xl">
          <SectionTitle eyebrow={t("01 — Education", "০১ — শিক্ষা")} title={t("Where I studied", "যেখানে পড়াশোনা করেছি")} />
          <div className="space-y-6 border-l border-current/15 pl-6">
            {education.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="relative"
              >
                <span className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full" style={{ background: "var(--color-amber)" }} />
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-xs opacity-50">{t.tr(item, "period")}</p>
                    <p className="font-display font-semibold">{t.tr(item, "degree")}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm opacity-70">
                      <GraduationCap size={14} className="shrink-0" style={{ color: "var(--tx-teal)" }} /> {item.institution}
                    </p>
                    <p className="mt-1.5 text-sm opacity-65">{t.tr(item, "desc")}</p>
                  </div>
                  {item.grade && <GradeRing grade={item.grade} />}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 md:px-8">
        <div className="mx-auto max-w-5xl">
          <SectionTitle eyebrow={t("02 — Certifications", "০২ — সার্টিফিকেশন")} title={t("Certifications", "সার্টিফিকেশন")} subtitle={t("Continuous learning and growth.", "শেখা আর বেড়ে ওঠা — কখনো থামে না।")} />
          <div className="grid gap-4 sm:grid-cols-2">
            {certifications.map((c) => (
              <GlassCard key={c.id} className="flex items-center justify-between gap-4 border-current/10 p-5">
                <div className="flex items-start gap-3">
                  <Award size={16} className="mt-0.5 shrink-0" style={{ color: "var(--tx-amber)" }} />
                  <div>
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="text-xs opacity-50">{t.tr(c, "provider")}</p>
                  </div>
                </div>
                <span
                  className="shrink-0 whitespace-nowrap rounded-full bg-current/5 px-2.5 py-1 font-mono text-xs"
                  style={c.status === "In progress" ? { color: "var(--tx-teal)" } : undefined}
                >
                  {c.year ? t.num(c.year) : t.tr(c, "status")}
                </span>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {degreeBlend && (
        <section className="relative overflow-hidden px-5 py-16 pb-28 md:px-8">
          <div className="mx-auto max-w-6xl">
            <SectionTitle eyebrow={t("03 — The equation", "০৩ — সমীকরণ")} title={t.tr(degreeBlend, "title")} subtitle={t.tr(degreeBlend, "subtitle")} align="center" />
            <Venn left={degreeBlend.left.code} right={degreeBlend.right.code} />

            <div className="mt-8 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1.15fr]">
              <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                <BlendCard side={degreeBlend.left} icon={Hammer} color="var(--color-violet)" />
              </motion.div>
              <Operator icon={Plus} />
              <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
                <BlendCard side={degreeBlend.right} icon={Lightbulb} color="var(--color-teal)" />
              </motion.div>
              <Operator icon={Equal} />
              <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
                <div
                  className="relative h-full overflow-hidden rounded-2xl p-5 text-[var(--color-ink)] shadow-xl"
                  style={{ background: "linear-gradient(135deg, var(--color-amber), color-mix(in srgb, var(--color-coral) 70%, var(--color-amber)))" }}
                >
                  <Sparkles size={20} />
                  <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] opacity-70">{t("Which makes me a", "যা আমাকে বানিয়েছে একজন")}</p>
                  <p className="mt-1 font-display text-2xl font-bold leading-tight">{t.tr(degreeBlend.result, "title")}</p>
                  <ul className="mt-4 space-y-1.5 text-sm font-medium">
                    {t.tr(degreeBlend.result, "points").map((p) => <li key={p} className="flex gap-2"><span>✓</span>{p}</li>)}
                  </ul>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
