// Thin adapter — all actual data lives in /db/profile.json.
// Edit that file to change site content; components import from here
// and never need to change.
import db from "../../db/profile.json";
import travelsDb from "../../db/travels.json";

export const profile = db.profile;
export const experience = db.experience;
export const currentlyLearning = db.currentlyLearning;
export const now = db.now;

// Skills are stored as plain name lists per group in the db; normalize them
// to objects here so components can keep reading `skill.name`.
export const skillGroups = db.skillGroups.map((g) => ({
  ...g,
  skills: g.skills.map((s) => (typeof s === "string" ? { name: s } : s)),
}));

// Flat tech list derived from the groups — no separate data entry needed.
export const techStack = skillGroups.flatMap((g) =>
  g.skills.map((s) => ({ name: s.name, category: g.title, status: s.status || g.title }))
);

// Stats marked with `derive` are counted from the data instead of typed in,
// so they stay correct as skills and trips are added.
const DERIVED = {
  skillCount: techStack.length,
  placesVisited: travelsDb.destinations.filter((d) => d.visited).length,
};

export const stats = db.stats.map(({ derive, ...s }) =>
  derive in DERIVED ? { ...s, value: DERIVED[derive] } : s
);
