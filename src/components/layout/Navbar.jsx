import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu, X, ChevronDown, Home, GraduationCap, Briefcase, Bus,
  Star, LayoutGrid, BookOpen, Gamepad2,
} from "lucide-react";
import ThemeToggle from "../ui/ThemeToggle";
import LangToggle from "../ui/LangToggle";
import { useT } from "../../i18n";
import CoffeeMug from "../ui/CoffeeMug";

const NAV = [
  { label: "Home", labelBn: "হোম", path: "/", icon: Home, color: "var(--tx-teal)" },
  { label: "Career", labelBn: "ক্যারিয়ার", path: "/career", icon: Briefcase, color: "var(--tx-violet)" },
  { label: "Education", labelBn: "শিক্ষা", path: "/education", icon: GraduationCap, color: "var(--tx-amber)" },
  { label: "Pastimes", labelBn: "অবসর", path: "/pastimes", icon: Bus, color: "var(--tx-coral)" },
  {
    label: "Faith", labelBn: "বিশ্বাস", path: "/faith", icon: Star, color: "var(--tx-amber)",
    children: [
      { label: "My Faith", labelBn: "আমার বিশ্বাস", path: "/faith", end: true, icon: Star, color: "var(--tx-amber)" },
      { label: "Our Prophet ﷺ", labelBn: "আমাদের নবী ﷺ", path: "/faith/prophet", icon: BookOpen, color: "var(--tx-teal)" },
    ],
  },
  { label: "Games", labelBn: "গেমস", path: "/extras/games", icon: Gamepad2, color: "var(--tx-teal)" },
  // Games lives under /extras, so Extras should not light up on a games page
  { label: "Extras", labelBn: "এক্সট্রা", path: "/extras", not: "/extras/games", icon: LayoutGrid, color: "var(--tx-violet)" },
];

function NavLabel({ label, Icon, isActive, color }) {
  return (
    <>
      <span className={isActive ? "font-bold" : ""} style={{ color: isActive ? "var(--color-amber)" : undefined }}>
        {label}
      </span>
      <Icon
        className="pointer-events-none absolute -top-0.5 -right-1.5 opacity-80 transition-all duration-200 ease-out group-hover:-top-1.5 group-hover:-right-3"
        style={{ width: "0.7em", height: "0.7em", color }}
      />
      {isActive && (
        <span
          className="absolute left-1/2 h-[2px] w-1/2 -translate-x-1/2 rounded-full"
          style={{ background: "var(--color-amber)", bottom: "-6px" }}
        />
      )}
    </>
  );
}

export default function Navbar() {
  const t = useT();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const { pathname } = useLocation();
  const on = (item, isActive) => isActive && !(item.not && pathname.startsWith(item.not));

  // Close the submenu after navigating
  useEffect(() => setDropdown(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "glass shadow-lg shadow-black/5" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
        <Link to="/" className="flex items-center gap-1.5 font-display text-lg font-semibold tracking-tight">
          <CoffeeMug size={22} />
          Mehedi
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) =>
            item.children ? (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => setDropdown(true)}
                onMouseLeave={() => setDropdown(false)}
              >
                <button
                  type="button"
                  onClick={() => setDropdown((o) => !o)}
                  aria-expanded={dropdown}
                  aria-haspopup="true"
                  className={`group relative flex items-center gap-1 rounded-full px-3.5 py-2 text-sm transition-opacity hover:opacity-100 ${
                    pathname.startsWith(item.path) ? "opacity-100" : "opacity-70"
                  }`}
                >
                  <span className="relative">
                    <NavLabel
                      label={t.tr(item, "label")}
                      Icon={item.icon}
                      isActive={pathname.startsWith(item.path)}
                      color={item.color}
                    />
                  </span>
                  <ChevronDown size={13} className={`ml-1.5 transition-transform ${dropdown ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {dropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="absolute left-0 mt-1 w-48 overflow-hidden rounded-xl border border-current/10 bg-paper p-1 shadow-xl shadow-black/10 dark:bg-ink-soft"
                    >
                      {item.children.map((c) => (
                        <NavLink
                          key={c.path}
                          to={c.path}
                          end={c.end}
                          className={({ isActive }) =>
                            `flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:opacity-100 hover:bg-current/5 ${
                              isActive ? "font-bold opacity-100" : "opacity-80"
                            }`
                          }
                          style={({ isActive }) => ({ color: isActive ? "var(--color-amber)" : undefined })}
                        >
                          <c.icon size={13} style={{ color: c.color }} />
                          {t.tr(c, "label")}
                        </NavLink>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `group relative rounded-full px-3.5 py-2 text-sm transition-opacity hover:opacity-100 ${
                    on(item, isActive) ? "opacity-100" : "opacity-70"
                  }`
                }
              >
                {({ isActive }) => (
                  <span className="relative">
                    <NavLabel label={t.tr(item, "label")} Icon={item.icon} isActive={on(item, isActive)} color={item.color} />
                  </span>
                )}
              </NavLink>
            )
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }))}
            className="hidden items-center gap-1 rounded-full border border-current/15 px-3 py-1.5 text-xs opacity-70 md:flex"
          >
            <kbd className="font-mono">Ctrl</kbd>
            <span className="opacity-50">+</span>
            <kbd className="font-mono">K</kbd>
          </button>
          <LangToggle className="hidden sm:flex" />
          <ThemeToggle />
          <NavLink
            to="/contact"
            className="hidden rounded-full bg-[var(--color-ink)] px-4 py-2 text-sm font-medium text-[var(--color-paper)] dark:bg-[var(--color-amber)] dark:text-[var(--color-ink)] md:inline-flex"
          >
            {t("Contact", "যোগাযোগ")}
          </NavLink>
          <button className="lg:hidden" onClick={() => setMobileOpen((o) => !o)} aria-label="Toggle menu">
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-current/10 bg-paper shadow-lg shadow-black/5 dark:bg-ink lg:hidden"
          >
            <div className="flex flex-col gap-1 px-5 pb-6">
              <div className="mb-2 flex justify-end sm:hidden"><LangToggle /></div>
              {NAV.flatMap((item) => (item.children ? item.children : [item])).map((item) => (
                <NavLink
                  key={item.path + item.label}
                  to={item.path}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm hover:bg-current/5 ${
                      on(item, isActive) ? "font-bold opacity-100" : "opacity-80"
                    }`
                  }
                  style={({ isActive }) => ({ color: on(item, isActive) ? "var(--color-amber)" : undefined })}
                >
                  <item.icon size={14} style={{ color: item.color }} />
                  {t.tr(item, "label")}
                </NavLink>
              ))}
              <NavLink
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="mt-2 rounded-full bg-[var(--color-ink)] px-4 py-2.5 text-center text-sm font-medium text-[var(--color-paper)] dark:bg-[var(--color-amber)] dark:text-[var(--color-ink)]"
              >
                {t("Contact", "যোগাযোগ")}
              </NavLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
