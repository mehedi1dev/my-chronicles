// Thin adapter — actual data lives in /db/fun.json.
import db from "../../db/fun.json";

export const WATCH_CATEGORIES = [
  { id: "anime", label: "Anime & Animation", labelBn: "অ্যানিমে ও অ্যানিমেশন" },
  { id: "movies", label: "Movies & Series", labelBn: "সিনেমা ও সিরিজ" },
  { id: "books", label: "Books & Audiobooks", labelBn: "বই ও অডিওবুক" },
];

export const watched = db.watched;
export const gamesPlayed = db.gamesPlayed;

export const imdbUrl = (id) => `https://www.imdb.com/title/${id}/`;
