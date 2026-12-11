import { motion } from "framer-motion";
import { Mail, MapPin } from "lucide-react";
import { FaWhatsapp, FaFacebook, FaLinkedin, FaGithub } from "react-icons/fa";
import GlassCard from "./GlassCard";
import { profile } from "../../data/profile";
import { useT } from "../../i18n";

const strip = (url) => (url || "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

// Any item left empty in db/profile.json is hidden.
const ITEMS = [
  { icon: Mail, label: "Email", labelBn: "ইমেইল", value: profile.email, href: `mailto:${profile.email}`, color: "var(--tx-amber)" },
  { icon: FaGithub, label: "GitHub", value: strip(profile.github), href: profile.github, color: "currentColor" },
  { icon: FaLinkedin, label: "LinkedIn", value: strip(profile.linkedin), href: profile.linkedin, color: "#0A66C2" },
  { icon: FaFacebook, label: "Facebook", value: strip(profile.facebook), href: profile.facebook, color: "#1877F2" },
  { icon: FaWhatsapp, label: "WhatsApp", value: profile.whatsapp, href: `https://wa.me/${(profile.whatsapp || "").replace(/[^\d]/g, "")}`, color: "#3fbfb0" },
  { icon: MapPin, label: "Address", labelBn: "ঠিকানা", value: profile.address, valueBn: profile.addressBn, href: `https://maps.google.com/?q=${encodeURIComponent(profile.address || "")}`, color: "var(--tx-coral)" },
].filter((item) => item.value);

export default function SocialInfoGrid() {
  const t = useT();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {ITEMS.map((item, i) => (
        <motion.a
          key={item.label}
          href={item.href}
          target="_blank"
          rel="noreferrer"
          title={t.tr(item, "value")}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.05 }}
          whileHover={{ y: -3 }}
          className="group block"
        >
          <GlassCard className="relative overflow-hidden p-5 border-current/10">
            <div className="flex items-center gap-3">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                style={{ background: "color-mix(in srgb, currentColor 10%, transparent)" }}
              >
                <item.icon size={18} style={{ color: item.color }} />
              </span>
              <div className="min-w-0">
                <p className="text-xs opacity-55">{t.tr(item, "label")}</p>
                <p className="truncate text-sm font-medium">{item.label === "Address" ? t("Tap to open in Maps", "Maps-এ খুলতে ট্যাপ করুন") : t.tr(item, "value")}</p>
              </div>
            </div>
            {/* hover reveal of full url/value */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-current/5 px-5 py-2 text-[11px] opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
              {t.tr(item, "value")}
            </div>
          </GlassCard>
        </motion.a>
      ))}
    </div>
  );
}
