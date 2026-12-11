import { useState } from "react";
import { ChevronDown } from "lucide-react";
import SEO from "../components/ui/SEO";
import PageHero from "../components/ui/PageHero";
import SectionTitle from "../components/ui/SectionTitle";
import GlassCard from "../components/ui/GlassCard";
import SocialInfoGrid from "../components/ui/SocialInfoGrid";
import WavingHand from "../components/ui/WavingHand";
import { profile } from "../data/profile";
import { useT } from "../i18n";

const FAQ = [
  {
    q: "What's your typical response time?", a: "Usually within 24 hours on weekdays.",
    qBn: "সাধারণত কত তাড়াতাড়ি উত্তর দেন?", aBn: "কর্মদিবসে সাধারণত ২৪ ঘণ্টার মধ্যেই।",
  },
  {
    q: "Do you take on short-term contract work?", a: "Yes — both short engagements and longer partnerships work well.",
    qBn: "স্বল্পমেয়াদি contract কাজ করেন?", aBn: "হ্যাঁ — ছোট কাজ আর দীর্ঘমেয়াদি পার্টনারশিপ, দুটোই আমার জন্য ভালো চলে।",
  },
  {
    q: "Can you help with AI/computer vision specifically?", a: "That's actually my favorite kind of project right now.",
    qBn: "বিশেষ করে AI/Computer Vision নিয়ে সাহায্য করতে পারবেন?", aBn: "সত্যি বলতে, এই মুহূর্তে এ ধরনের প্রজেক্টই আমার সবচেয়ে প্রিয়।",
  },
];

function FaqItem({ item }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <GlassCard className="border-current/10 overflow-hidden">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between p-5 text-left">
        <span className="font-medium text-sm">{t.tr(item, "q")}</span>
        <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <p className="px-5 pb-5 text-sm opacity-65">{t.tr(item, "a")}</p>}
    </GlassCard>
  );
}

export default function Contact() {
  const t = useT();
  return (
    <>
      <SEO
        title={t("Contact", "যোগাযোগ")}
        description={t(
          "Get in touch with S. M. Mehedi, a full stack developer in Dhaka, Bangladesh — for full-stack and AI-integration projects, collaborations or a quick hello.",
          "ঢাকার Full Stack Developer এস. এম. মেহেদীর সাথে যোগাযোগ করুন — Full Stack বা AI-integration প্রজেক্ট, একসাথে কাজ, কিংবা শুধু একটা হ্যালো বলতে।"
        )}
      />
      <PageHero eyebrow={t("Contact", "যোগাযোগ")} title={t("Let's build something together", "চলুন একসাথে কিছু বানাই")} theme="contact"
        subtitle={t(
          "Whether it's a full product, an AI integration, or just a technical chat over coffee — I'd love to hear from you.",
          "পুরো একটা প্রোডাক্ট হোক, AI integration হোক, বা কফির কাপে টেকনিক্যাল আড্ডা — আপনার কথা শুনতে পেলে ভালো লাগবে।"
        )} />

      <section className="py-10 px-5 md:px-8">
        <div className="mx-auto max-w-4xl">
          <GlassCard className="mb-10 flex flex-col items-center gap-4 p-8 text-center border-current/10 sm:flex-row sm:text-left">
            <WavingHand size={88} className="shrink-0" />
            <div>
              <p className="font-display text-xl font-semibold">{t(`Hey, I'm ${profile.name} 👋`, `হাই, আমি ${t.tr(profile, "name")} 👋`)}</p>
              <p className="mt-1 text-sm opacity-65">
                {t(
                  "Every card below is clickable — reach me wherever's easiest for you.",
                  "নিচের প্রতিটা কার্ডেই ক্লিক করা যায় — যেখানে আপনার সুবিধা, সেখানেই যোগাযোগ করুন।"
                )}
              </p>
            </div>
          </GlassCard>

          <SocialInfoGrid />
        </div>
      </section>

      <section className="py-16 px-5 md:px-8 pb-28">
        <div className="mx-auto max-w-3xl">
          <SectionTitle eyebrow={t("FAQ", "প্রশ্নোত্তর")} title={t("A few common questions", "কিছু সাধারণ প্রশ্ন")} />
          <div className="space-y-3">
            {FAQ.map((item) => <FaqItem key={item.q} item={item} />)}
          </div>
        </div>
      </section>
    </>
  );
}
