import { motion } from "framer-motion";
import { ExternalLink, Users, TrendingUp, Briefcase } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import GlassCard from "./GlassCard";
import TechBadge from "./TechBadge";
import { useT } from "../../i18n";

const COMPACT_TAGS = 4;

// Every field except title/description is optional — the card only shows
// what the project in db/projects.json actually has.
// `compact` = the small 4-up version used on the home page.
export default function ProjectCard({ project, index = 0, compact = false }) {
  const t = useT();
  const tags = project.tags || [];
  const shownTags = compact ? tags.slice(0, COMPACT_TAGS) : tags;
  const hiddenTags = tags.length - shownTags.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ delay: index * 0.06 }}
      whileHover={{ y: -6 }}
      className="h-full"
    >
      <GlassCard className={`group flex h-full flex-col border-current/10 ${compact ? "gap-3 p-4" : "gap-4 p-5 sm:p-6"}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className={`font-mono uppercase tracking-wide opacity-50 ${compact ? "text-[10px]" : "text-xs"}`}>{t.tr(project, "category")}</p>
            <h3 className={`mt-1 font-display font-semibold ${compact ? "text-base leading-snug" : "text-lg sm:text-xl"}`}>{t.tr(project, "title")}</h3>
          </div>
          <div className="flex shrink-0 gap-2 opacity-70 transition-opacity group-hover:opacity-100">
            {project.github && (
              <a href={project.github} target="_blank" rel="noreferrer" aria-label={t(`${project.title} on GitHub`, `GitHub-এ ${t.tr(project, "title")}`)}>
                <FaGithub size={compact ? 16 : 18} />
              </a>
            )}
            {project.demo && (
              <a href={project.demo} target="_blank" rel="noreferrer" aria-label={t(`Visit ${project.title}`, `${t.tr(project, "title")} দেখুন`)}>
                <ExternalLink size={compact ? 16 : 18} />
              </a>
            )}
          </div>
        </div>

        <p className={compact ? "line-clamp-3 text-[13px] leading-relaxed opacity-75" : "text-sm opacity-75"}>{t.tr(project, "description")}</p>

        {project.impact && (
          <p
            className={`flex items-start gap-2 rounded-xl font-medium ${compact ? "px-2.5 py-1.5 text-xs" : "px-3 py-2 text-sm"}`}
            style={{ background: "color-mix(in srgb, var(--color-teal) 12%, transparent)" }}
          >
            <TrendingUp size={compact ? 13 : 15} className="mt-0.5 shrink-0" style={{ color: "var(--tx-teal)" }} />
            {t.tr(project, "impact")}
          </p>
        )}

        {!compact && (project.challenges || project.solution) && (
          <div className="grid grid-cols-1 gap-2 text-xs opacity-70 sm:grid-cols-2">
            {project.challenges && <p><span className="font-medium opacity-100">{t("Challenge:", "চ্যালেঞ্জ:")}</span> {t.tr(project, "challenges")}</p>}
            {project.solution && <p><span className="font-medium opacity-100">{t("Solution:", "সমাধান:")}</span> {t.tr(project, "solution")}</p>}
          </div>
        )}

        {shownTags.length > 0 && (
          <div className={`mt-auto flex flex-wrap ${compact ? "gap-1.5" : "gap-2"}`}>
            {shownTags.map((tag) => <TechBadge key={tag}>{tag}</TechBadge>)}
            {hiddenTags > 0 && <span className="self-center font-mono text-[11px] opacity-50">+{t.num(hiddenTags)}</span>}
          </div>
        )}

        {(project.role || project.team) && (
          <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-current/10 text-xs opacity-60 ${compact ? "pt-2 text-[11px]" : "pt-2"} ${shownTags.length ? "" : "mt-auto"}`}>
            {project.role && <span className="flex items-center gap-1"><Briefcase size={12} /> {t.tr(project, "role")}</span>}
            {project.team && <span className="flex items-center gap-1"><Users size={12} /> {t.tr(project, "team")}</span>}
          </div>
        )}
      </GlassCard>
    </motion.div>
  );
}
