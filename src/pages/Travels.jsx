import { lazy } from "react";
import SEO from "../components/ui/SEO";
import PageHero from "../components/ui/PageHero";
import SectionTitle from "../components/ui/SectionTitle";
import TravelTimelineCarousel from "../components/ui/TravelTimelineCarousel";
import TravelMotivation from "../components/ui/TravelMotivation";
import ClientOnly from "../components/ui/ClientOnly";
import WatchedList from "../components/ui/WatchedList";
import GamesPlayed from "../components/ui/GamesPlayed";
import { travelStories } from "../data/travels";
import { watched, gamesPlayed } from "../data/fun";
import { useT } from "../i18n";

// Leaflet needs a real browser, so the map loads client-side only.
const TravelMap = lazy(() => import("../components/ui/TravelMap"));

export default function Travels() {
  const t = useT();
  return (
    <>
      <SEO
        title={t("Pastimes — Travels, Films, Books & Games", "অবসর — বাংলাদেশ ভ্রমণ, সিনেমা, বই ও গেম")}
        description={t(
          "S. M. Mehedi's pastimes: travels across Bangladesh — Sajek Valley, Bandarban, Jaflong, Cox's Bazar, Kaptai Lake, Durgapur's white clay hills, Mahasthangarh and more — plus his favourite films, anime, Bengali books and games, with IMDb ratings.",
          "সাজেক, বান্দরবান, জাফলং, কক্সবাজার, কাপ্তাই লেক, দুর্গাপুরের সাদা মাটির পাহাড়সহ এস. এম. মেহেদীর বাংলাদেশ ভ্রমণের গল্প, আর প্রিয় সিনেমা, অ্যানিমে, বাংলা বই ও গেম।"
        )}
      />
      <PageHero
        eyebrow={t("Pastimes", "অবসর")}
        title={t("The things that fill my free time", "অবসর সময়টা যেভাবে কাটে")}
        subtitle={t(
          "Hill tracts, river towns and old heritage sites across Bangladesh — plus the films, anime, books and games I keep coming back to.",
          "বাংলাদেশের পাহাড়, নদীর শহর আর পুরোনো ঐতিহ্যের জায়গাগুলো — সঙ্গে সেই সিনেমা, অ্যানিমে, বই আর গেম, যেগুলোর কাছে বারবার ফিরে যাই।"
        )}
        theme="travel"
      />

      <section id="map" className="scroll-mt-24 px-5 py-16 md:px-8">
        <div className="mx-auto max-w-6xl">
          <SectionTitle
            eyebrow={t("01 — Interactive map", "০১ — ইন্টারঅ্যাকটিভ ম্যাপ")}
            title={t("Where I've been & where I'm headed", "কোথায় কোথায় গেছি, আর কোথায় যাব")}
            subtitle={t(
              "Follow the timeline, newest trip first — click a stop to fly the map there. ★ marks a favorite.",
              "টাইমলাইন ধরে চলুন, সবচেয়ে নতুন সফর সবার ওপরে — কোনো জায়গায় ক্লিক করলেই ম্যাপ উড়ে যাবে সেখানে। ★ মানে প্রিয় জায়গা।"
            )}
          />
          <TravelMotivation compact />
          <ClientOnly fallback={<div className="h-[480px] animate-pulse rounded-3xl bg-current/5" />}>
            <TravelMap />
          </ClientOnly>
        </div>
      </section>

      <section id="stories" className="scroll-mt-24 px-5 py-16 md:px-8">
        <div className="mx-auto max-w-6xl">
          <SectionTitle
            eyebrow={t("02 — Travel stories", "০২ — ভ্রমণের গল্প")}
            title={t("A timeline of the trips I remember best", "যে সফরগুলো সবচেয়ে বেশি মনে থাকে")}
          />
          <TravelTimelineCarousel stories={travelStories} />
        </div>
      </section>

      <section id="watched" className="scroll-mt-24 px-5 py-16 md:px-8">
        <div className="mx-auto max-w-6xl">
          <SectionTitle
            eyebrow={t("03 — Watched & read", "০৩ — দেখা ও পড়া")}
            title={t("Stories I keep coming back to", "যে গল্পগুলোর কাছে বারবার ফিরি")}
            subtitle={t(
              "Films, series, anime and the Bengali classics I grew up with — with directors, authors and IMDb ratings.",
              "সিনেমা, সিরিজ, অ্যানিমে আর ছোটবেলার সঙ্গী বাংলা ক্লাসিক — পরিচালক, লেখক আর IMDb রেটিংসহ।"
            )}
          />
          <WatchedList items={watched} />
        </div>
      </section>

      <section id="games" className="scroll-mt-24 px-5 py-16 pb-28 md:px-8">
        <div className="mx-auto max-w-6xl">
          <SectionTitle
            eyebrow={t("04 — Games I've played", "০৪ — যে গেমগুলো খেলেছি")}
            title={t("Where my free evenings go", "অবসরের সন্ধ্যাগুলো যেখানে কাটে")}
            subtitle={t("Open worlds, long campaigns and the odd mobile match.", "ওপেন ওয়ার্ল্ড, লম্বা ক্যাম্পেইন আর মাঝেমধ্যে মোবাইলে এক-আধটা ম্যাচ।")}
          />
          <GamesPlayed items={gamesPlayed} />
        </div>
      </section>
    </>
  );
}
