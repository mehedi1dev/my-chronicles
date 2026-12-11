import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useT } from "../../i18n";

// Back link used at the top of every page under /extras.
export default function BackToOthers() {
  const t = useT();
  return (
    <Link
      to="/extras"
      aria-label={t("Back to Extras", "এক্সট্রায় ফিরে যান")}
      className="group inline-flex items-center gap-1.5 rounded-full border border-current/15 bg-current/5 px-3 py-1 text-xs transition-colors hover:border-current/30 hover:bg-current/10"
    >
      <ArrowLeft size={13} className="transition-transform group-hover:-translate-x-0.5" />
      {t("Back", "ফিরে যান")}
    </Link>
  );
}
