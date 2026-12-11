import { Link } from "react-router-dom";
import { Mail, MapPin, Send } from "lucide-react";
import { profile } from "../../data/profile";
import { SOCIAL_LINKS } from "../../data/socials";
import SectionTitle from "../ui/SectionTitle";
import AnimatedButton from "../ui/AnimatedButton";
import Doodles from "../ui/Doodles";
import GlassCard from "../ui/GlassCard";
import { useT } from "../../i18n";

export default function ContactPreview() {
  const t = useT();
  return (
    <section className="relative overflow-hidden py-24 px-5 md:px-8">
      <Doodles theme="contact" />
      <div className="relative mx-auto max-w-3xl">
        <SectionTitle eyebrow={t("Let's talk", "চলুন কথা বলি")} title={t("Have a project in mind?", "মাথায় কোনো প্রজেক্ট ঘুরছে?")} align="center" />
        <GlassCard className="border-current/10 p-6 sm:p-8">
          <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:justify-between sm:text-left">
            <div className="flex min-w-0 flex-col items-center gap-3 sm:flex-row sm:flex-wrap">
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="flex max-w-full items-center gap-2.5 rounded-full bg-current/5 px-4 py-2.5 text-sm hover:bg-current/10"
                >
                  <Mail size={15} className="shrink-0" style={{ color: "var(--tx-amber)" }} />
                  <span className="truncate">{profile.email}</span>
                </a>
              )}
              <span className="flex items-center gap-2.5 rounded-full bg-current/5 px-4 py-2.5 text-sm">
                <MapPin size={15} style={{ color: "var(--tx-teal)" }} />
                {t.tr(profile, "location")}
              </span>
            </div>
            <AnimatedButton as={Link} to="/contact" className="shrink-0">
              {t("Say hello", "হ্যালো বলুন")} <Send size={14} />
            </AnimatedButton>
          </div>

          {SOCIAL_LINKS.length > 0 && (
            <div className="mt-6 flex flex-col items-center gap-3 border-t border-dashed border-current/15 pt-5 sm:flex-row sm:justify-between">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-55">{t("Or find me on", "অথবা খুঁজে পাবেন")}</p>
              <div className="flex flex-wrap justify-center gap-2">
                {SOCIAL_LINKS.map(({ id, icon: Icon, href, label, brand }) => (
                  <a
                    key={id}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center gap-2 rounded-full border border-current/15 px-3.5 py-2 text-sm font-medium transition hover:-translate-y-0.5 hover:border-current/30"
                  >
                    <Icon size={15} className="transition-colors group-hover:text-(--brand)" style={{ "--brand": brand }} />
                    {label}
                  </a>
                ))}
              </div>
            </div>
          )}
        </GlassCard>
        <p className="mt-4 text-center text-sm opacity-60">
          {t(
            "Currently available for full-stack and AI-integration projects. Usually reply within a day.",
            "এই মুহূর্তে Full Stack আর AI-integration প্রজেক্টের জন্য available। সাধারণত এক দিনের মধ্যেই উত্তর দিই।"
          )}
        </p>
      </div>
    </section>
  );
}
