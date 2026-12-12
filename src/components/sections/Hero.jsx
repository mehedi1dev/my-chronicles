import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import Doodles from "../ui/Doodles";
import { Intro } from "./HeroParts";
import HeroBoard from "./HeroBoard";
import { useT } from "../../i18n";

// Home hero: intro on the left, the pin board (HeroBoard) on the right.
export default function Hero() {
  const t = useT();
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden pt-24 pb-12">
      <Doodles theme="coding" />

      {/* ambient blobs */}
      <div className="animate-blob absolute -top-24 -left-24 h-80 w-80 opacity-30 blur-3xl" style={{ background: "var(--color-amber)" }} />
      <div className="animate-blob absolute -bottom-24 -right-16 h-96 w-96 opacity-20 blur-3xl" style={{ background: "var(--color-teal)", animationDelay: "3s" }} />

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-5 md:px-8 lg:grid-cols-2">
        <Intro />
        <HeroBoard />
      </div>

      <motion.a
        href="#about"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 opacity-50 lg:block"
        aria-label={t("Scroll down", "নিচে স্ক্রল করুন")}
      >
        <ArrowDown size={20} />
      </motion.a>
    </section>
  );
}
