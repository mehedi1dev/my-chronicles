import { Link } from "react-router-dom";
import SocialIcons from "../ui/SocialIcons";
import CoffeeMug from "../ui/CoffeeMug";
import { profile } from "../../data/profile";
import { useT } from "../../i18n";

const columns = [
  {
    title: "Explore", titleBn: "ঘুরে দেখুন",
    links: [
      { label: "Home", labelBn: "হোম", path: "/" },
      { label: "Career", labelBn: "ক্যারিয়ার", path: "/career" },
      { label: "Projects", labelBn: "Projects", path: "/career#projects" },
    ],
  },
  {
    title: "About", titleBn: "আমার সম্পর্কে",
    links: [
      { label: "Education", labelBn: "পড়াশোনা", path: "/education" },
      { label: "Pastimes", labelBn: "অবসরে", path: "/pastimes" },
      { label: "Watched & read", labelBn: "যা দেখেছি ও পড়েছি", path: "/pastimes#watched" },
    ],
  },
  {
    title: "Beyond Code", titleBn: "কোডের বাইরে",
    links: [
      { label: "Games", labelBn: "গেমস", path: "/extras/games" },
      { label: "My Faith", labelBn: "আমার বিশ্বাস", path: "/faith" },
      { label: "Our Prophet ﷺ", labelBn: "আমাদের নবী ﷺ", path: "/faith/prophet" },
      { label: "Extras", labelBn: "এক্সট্রা", path: "/extras" },
      { label: "Calendar", labelBn: "ক্যালেন্ডার", path: "/extras/calendar" },
    ],
  },
];

export default function Footer() {
  const t = useT();
  return (
    <footer className="relative border-t border-current/10 px-5 pb-8 pt-16 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 font-display text-2xl font-semibold">
              <CoffeeMug size={30} />
              {t("Mehedi", "মেহেদী")}
            </Link>
            <p className="mt-3 max-w-xs text-sm opacity-60">{t.tr(profile, "tagline")}</p>
            <SocialIcons className="mt-5" />
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <p className="mb-3 text-xs font-mono uppercase tracking-wide opacity-50">{t.tr(col, "title")}</p>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.path}>
                    <Link to={l.path} className="text-sm opacity-70 hover:opacity-100">
                      {t.tr(l, "label")}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-current/10 pt-6 text-xs opacity-50 md:flex-row">
          <p>
            {t(
              `© ${new Date().getFullYear()} ${profile.name}. Built with React, Vite & a lot of coffee.`,
              `© ${t.num(new Date().getFullYear())} ${t.tr(profile, "name")}। React, Vite আর অনেকখানি কফি দিয়ে তৈরি।`
            )}
          </p>
          <p>{t(`Designed & developed from ${profile.location}.`, `${t.tr(profile, "location")} থেকে ডিজাইন ও ডেভেলপ করা।`)}</p>
        </div>
      </div>
    </footer>
  );
}
