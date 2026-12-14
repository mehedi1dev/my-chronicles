import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Search, Home, GraduationCap, Briefcase, Plane, Gamepad2, Moon as MoonIcon,
  LayoutGrid, CalendarDays, Mail, Download, SunMoon, BookOpen,
} from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { useTheme } from "../../hooks/useTheme";
import { profile } from "../../data/profile";
import { useT } from "../../i18n";

const ROUTES = [
  { label: "Home", labelBn: "হোম", path: "/", desc: "Back to the landing page", descBn: "প্রথম পাতায় ফিরে যান", icon: Home },
  { label: "Education", labelBn: "পড়াশোনা", path: "/education", desc: "Timeline, courses & books", descBn: "টাইমলাইন, কোর্স ও বই", icon: GraduationCap },
  { label: "Career", labelBn: "ক্যারিয়ার", path: "/career", desc: "Journey timeline, skills & projects", descBn: "যাত্রার টাইমলাইন, Skills ও Projects", icon: Briefcase },
  { label: "Pastimes", labelBn: "অবসরে", path: "/pastimes", desc: "Travels, films, anime, books & games", descBn: "ভ্রমণ, সিনেমা, অ্যানিমে, বই ও গেমস", icon: Plane },
  { label: "Games", labelBn: "গেমস", path: "/extras/games", desc: "Snake, DX-Ball, Pac-Chase & more", descBn: "Snake, DX-Ball, Pac-Chase সহ আরও অনেক", icon: Gamepad2 },
  { label: "Faith", labelBn: "বিশ্বাস", path: "/faith", desc: "Qur'an, prayer times & hadith", descBn: "কুরআন, নামাজের সময় ও হাদিস", icon: MoonIcon },
  { label: "Our Prophet ﷺ", labelBn: "আমাদের নবী ﷺ", path: "/faith/prophet", desc: "Seerah: a visual roadmap of his life", descBn: "সীরাত: জীবনের ভিজ্যুয়াল রোডম্যাপ", icon: BookOpen },
  { label: "Extras", labelBn: "এক্সট্রা", path: "/extras", desc: "Free tools & games", descBn: "ফ্রি টুলস ও গেমস", icon: LayoutGrid },
  { label: "Calendar", labelBn: "ক্যালেন্ডার", path: "/extras/calendar", desc: "Bangladesh govt holidays & countdown", descBn: "বাংলাদেশের সরকারি ছুটি ও কাউন্টডাউন", icon: CalendarDays },
  { label: "Contact", labelBn: "যোগাযোগ", path: "/contact", desc: "Email, socials & FAQ", descBn: "ইমেইল, সোশ্যাল ও প্রশ্নোত্তর", icon: Mail },
];

export default function CommandPalette() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { toggleTheme } = useTheme();

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const close = () => { setOpen(false); setQuery(""); };

  const ACTIONS = useMemo(
    () => [
      { label: t("Toggle theme", "থিম বদলান"), desc: t("Switch between light & dark", "লাইট ও ডার্ক মোডের মধ্যে বদলান"), icon: SunMoon, run: () => { toggleTheme(); close(); } },
      profile.resumeUrl && { label: t("View resume", "রিজিউমে দেখুন"), desc: t("Opens my resume in a new tab", "নতুন ট্যাবে আমার রিজিউমে খুলবে"), icon: Download, run: () => { window.open(profile.resumeUrl, "_blank"); close(); } },
      profile.email && { label: t("Email me", "আমাকে ইমেইল করুন"), desc: profile.email, icon: Mail, run: () => { window.location.href = `mailto:${profile.email}`; close(); } },
      profile.github && { label: t("Open GitHub", "GitHub খুলুন"), desc: t("View my repositories", "আমার repositories দেখুন"), icon: FaGithub, run: () => { window.open(profile.github, "_blank"); close(); } },
      profile.linkedin && { label: t("Open LinkedIn", "LinkedIn খুলুন"), desc: t("Connect with me", "আমার সাথে যুক্ত হোন"), icon: FaLinkedin, run: () => { window.open(profile.linkedin, "_blank"); close(); } },
    ].filter(Boolean), // empty values in db/profile.json are hidden
    [toggleTheme, t]
  );

  const results = useMemo(() => {
    const q = query.toLowerCase();
    const routeMatches = ROUTES.filter((r) =>
      [r.label, r.desc, r.labelBn, r.descBn].some((v) => v && v.toLowerCase().includes(q))
    ).map((r) => ({ ...r, label: t.tr(r, "label"), desc: t.tr(r, "desc"), run: () => go(r.path) }));
    const actionMatches = ACTIONS.filter((a) => a.label.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q));
    return [...routeMatches, ...actionMatches];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, ACTIONS, t]);

  const go = (path) => {
    navigate(path);
    close();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-start justify-center bg-black/40 backdrop-blur-sm px-4 pt-24"
          onClick={close}
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
            className="glass w-full max-w-lg rounded-2xl p-2 shadow-2xl"
          >
            <div className="flex items-center gap-2 border-b border-current/10 px-3 py-3">
              <Search size={16} className="opacity-50" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("Jump to a section or run a command…", "কোনো সেকশনে যান বা কমান্ড চালান…")}
                className="w-full bg-transparent text-sm outline-none placeholder:opacity-50"
              />
              <kbd className="rounded border border-current/20 px-1.5 py-0.5 text-[10px] opacity-50">esc</kbd>
            </div>
            <div className="max-h-80 overflow-y-auto py-2">
              {results.length === 0 && (
                <p className="px-4 py-3 text-sm opacity-50">{t("No matches.", "কিছু মেলেনি।")}</p>
              )}
              {results.map((r) => (
                <button
                  key={r.label}
                  onClick={r.run}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-current/5"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-current/5">
                    <r.icon size={15} className="opacity-70" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium">{r.label}</span>
                    <span className="block truncate text-xs opacity-50">{r.desc}</span>
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
