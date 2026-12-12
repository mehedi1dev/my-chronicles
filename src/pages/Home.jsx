import SEO from "../components/ui/SEO";
import Hero from "../components/sections/Hero";
import About from "../components/sections/About";
import ExploreSite from "../components/sections/ExploreSite";
import Testimonials from "../components/sections/Testimonials";
import ContactPreview from "../components/sections/ContactPreview";
import { useT } from "../i18n";

export default function Home() {
  const t = useT();
  return (
    <>
      <SEO
        description={t(
          "Portfolio of S. M. (Syed Mohammad) Mehedi, a full stack software developer in Dhaka, Bangladesh — web apps with React, Node.js, .NET Core and AI. Projects, skills, experience, free tools and contact.",
          "এস. এম. মেহেদী — ঢাকা, বাংলাদেশের Full Stack Software Developer। React, Node.js, .NET Core ও AI দিয়ে প্রোডাক্ট বানাই। দেখুন আমার Projects, Skills, অভিজ্ঞতা ও যোগাযোগের তথ্য।"
        )}
      />
      <Hero />
      <About />
      <ExploreSite />
      <Testimonials />
      <ContactPreview />
    </>
  );
}
