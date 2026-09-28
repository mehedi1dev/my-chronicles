// Thin adapter — actual data lives in /db/travels.json.
// Travel stories are derived from `destinations` here (not stored twice) so
// the interactive map and the stories carousel always share one source.
import db from "../../db/travels.json";
import { driveImage } from "../utils/driveImage";

// "2022-01-16" -> "Jan 16, 2022". Parsed as a local date so it never shifts
// a day because of the viewer's time zone.
function formatVisit(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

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
    location: `${d.name}, ${d.area || d.country}`,
    date: d.date,
    weather: d.weather,
    experience: d.description,
    memories: d.memories,
    images: d.images,
  }));

// Quick stats + turning-point style "passport stamps" derived straight from
// the destinations list — no separate data entry needed.
export const travelStats = [
  { label: "Countries visited", value: new Set(destinations.filter((d) => d.visited).map((d) => d.country)).size },
  { label: "Cities & spots", value: destinations.filter((d) => d.visited).length },
  { label: "Categories explored", value: new Set(destinations.map((d) => d.category)).size },
  { label: "Stories logged", value: travelStories.length },
];
