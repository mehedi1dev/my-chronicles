import { Link } from "react-router-dom";
import AnimatedButton from "../components/ui/AnimatedButton";
import SEO from "../components/ui/SEO";
import { useT } from "../i18n";

export default function NotFound() {
  const t = useT();
  return (
    <>
      <SEO title={t("Page not found", "পাতাটি পাওয়া যায়নি")} noindex />
      <section className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
        <p className="font-display text-7xl font-bold text-gradient">{t.num(404)}</p>
        <p className="mt-3 text-lg opacity-70">{t("This route hasn't been deployed yet.", "এই route এখনো deploy করা হয়নি।")}</p>
        <div className="mt-6">
          <AnimatedButton as={Link} to="/">{t("Back to home", "হোমে ফিরে যান")}</AnimatedButton>
        </div>
      </section>
    </>
  );
}
