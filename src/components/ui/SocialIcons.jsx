import { ALL_LINKS } from "../../data/socials";
import { useT } from "../../i18n";

// Round icon links: GitHub, LinkedIn, Facebook, Email (empty ones in db/profile.json are hidden).
export default function SocialIcons({ className = "", size = "md" }) {
  const t = useT();
  const box = size === "sm" ? "h-9 w-9" : "h-10 w-10";
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {ALL_LINKS.map(({ id, icon: Icon, href, label, labelBn, brand }) => (
        <a
          key={id}
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={t(label, labelBn)}
          title={t(label, labelBn)}
          className={`group flex ${box} items-center justify-center rounded-full border border-current/15 bg-current/5 transition-transform hover:-translate-y-1 hover:border-current/30`}
        >
          <Icon size={16} className="transition-colors group-hover:text-(--brand)" style={{ "--brand": brand }} />
        </a>
      ))}
    </div>
  );
}
