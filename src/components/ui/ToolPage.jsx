import SEO from "./SEO";
import Doodles from "./Doodles";
import BackToOthers from "./BackToOthers";
import { useT } from "../../i18n";

// Shared shell for every page under /extras: back button + eyebrow on one
// line, title, subtitle (all centred, so the tool sits in the middle of the
// screen), then the tool itself.
export default function ToolPage({ name, title, subtitle, seoTitle, seoDescription, children, width = "max-w-5xl" }) {
  const t = useT();
  return (
    <>
      <SEO title={seoTitle || title} description={seoDescription || subtitle} />
      <section className="relative overflow-hidden px-5 pb-24 pt-28 md:px-8">
        <Doodles theme="tools" />
        <div className={`relative mx-auto ${width}`}>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <BackToOthers />
            <p className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: "var(--tx-amber)" }}>
              {t("Extras", "এক্সট্রা")} · {name}
            </p>
          </div>
          <h1 className="mt-3 text-center font-display text-4xl font-bold sm:text-5xl">{title}</h1>
          {subtitle && <p className="mx-auto mt-3 max-w-2xl text-center text-base opacity-70">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </section>
    </>
  );
}
