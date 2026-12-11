// Thin adapter — actual data lives in /db/travels.json.
// Travel stories are derived from `destinations` here (not stored twice) so
// the interactive map and the stories carousel always share one source.
import db from "../../db/travels.json";
import { driveImage } from "../utils/driveImage";
import { toBnDigits } from "../i18n";

// "2022-01-16" -> "Jan 16, 2022", or month-only "2019-03" -> "Mar 2019".
// Pass lang "bn" for Bangla ("১৬ জানুয়ারি ২০২২"). Bangla is built by hand rather
// than with Intl so the pre-rendered HTML and the browser always agree.
// Parsed as a local date so it never shifts a day because of the time zone.
export const BN_MONTHS = [
  "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
  "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর",
];
export function formatVisit(iso, lang = "en") {
  const [y, m, d] = iso.split("-").map(Number);
  if (lang === "bn") return toBnDigits(`${d ? `${d} ` : ""}${BN_MONTHS[m - 1]} ${y}`);
  const opts = d ? { month: "short", day: "numeric", year: "numeric" } : { month: "short", year: "numeric" };
  return new Date(y, m - 1, d || 1).toLocaleDateString("en-US", opts);
}

// Date label for a destination (or a story derived from one) in the given language.
export const visitLabel = (d, lang = "en") =>
  d.visited && d.visitedOn ? formatVisit(d.visitedOn, lang) : lang === "bn" ? "ইচ্ছেতালিকায়" : "Wishlist";

// Oldest trip first; destinations without a visit date (wishlist) go last.
export const destinations = db.destinations
  .map((d) => ({
    ...d,
    date: d.visited && d.visitedOn ? formatVisit(d.visitedOn) : "Wishlist",
    images: (d.images || []).map((url) => driveImage(url)),
    memories: d.memories || [],
  }))
  .sort((a, b) => (a.visitedOn || "9999").localeCompare(b.visitedOn || "9999"));

export const travelMotivations = db.travelMotivations;

export const travelStories = destinations
  .filter((d) => d.visited && d.storyTitle)
  .map((d) => ({
    id: `${d.id}-story`,
    title: d.storyTitle,
    titleBn: d.storyTitleBn,
    location: `${d.name}, ${d.area || d.country}`,
    locationBn: `${d.nameBn || d.name}, ${d.areaBn || d.countryBn || d.area || d.country}`,
    date: d.date,
    weather: d.weather,
    experience: d.description,
    experienceBn: d.descriptionBn,
    memories: d.memories,
    images: d.images,
    // extra fields for the "See all travels" modal
    name: d.name,
    nameBn: d.nameBn,
    visited: d.visited,
    category: d.category,
    favorite: !!d.favorite,
    visitedOn: d.visitedOn,
    lat: d.lat,
    lng: d.lng,
  }));

// Quick stats + turning-point style "passport stamps" derived straight from
// the destinations list — no separate data entry needed.
export const travelStats = [
  { label: "Countries visited", value: new Set(destinations.filter((d) => d.visited).map((d) => d.country)).size },
  { label: "Cities & spots", value: destinations.filter((d) => d.visited).length },
  { label: "Categories explored", value: new Set(destinations.map((d) => d.category)).size },
  { label: "Stories logged", value: travelStories.length },
];
