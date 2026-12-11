// One list of social links for the hero visiting card, the floating bar (bottom left),
// the footer and the contact sections. URLs live in db/profile.json — an empty value
// hides that icon everywhere.
import { FaGithub, FaLinkedin, FaFacebook } from "react-icons/fa";
import { Mail } from "lucide-react";
import { profile } from "./profile";

export const SOCIAL_LINKS = [
  { id: "github", icon: FaGithub, href: profile.github, label: "GitHub", brand: "currentColor" }, // follows the theme's text colour
  { id: "linkedin", icon: FaLinkedin, href: profile.linkedin, label: "LinkedIn", brand: "#0A66C2" },
  { id: "facebook", icon: FaFacebook, href: profile.facebook, label: "Facebook", brand: "#1877F2" },
].filter((l) => l.href);

export const EMAIL_LINK = profile.email
  ? { id: "email", icon: Mail, href: `mailto:${profile.email}`, label: "Email", labelBn: "ইমেইল", brand: "var(--tx-amber)" }
  : null;

// Socials followed by email — for places that show them all as icons.
export const ALL_LINKS = EMAIL_LINK ? [...SOCIAL_LINKS, EMAIL_LINK] : SOCIAL_LINKS;
