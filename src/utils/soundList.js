// The focus-sound menu (ids match the recipes in ambientSounds.js). Kept separate
// so the page can show the menu without loading the audio engine.
export const SOUND_GROUPS = [
  {
    title: "Ambience", titleBn: "পরিবেশ",
    sounds: [
      { id: "rain", label: "Rain", labelBn: "বৃষ্টি", emoji: "🌧️" },
      { id: "wind", label: "Wind", labelBn: "বাতাস", emoji: "💨" },
      { id: "fireplace", label: "Fireplace", labelBn: "আগুনের আঁচ", emoji: "🔥" },
      { id: "ocean", label: "Ocean waves", labelBn: "সমুদ্রের ঢেউ", emoji: "🌊" },
      { id: "thunder", label: "Thunderstorm", labelBn: "বজ্রঝড়", emoji: "⛈️" },
      { id: "stream", label: "River stream", labelBn: "নদীর স্রোত", emoji: "🏞️" },
      { id: "brown", label: "Brown noise", labelBn: "ব্রাউন নয়েজ", emoji: "🟤" },
      { id: "white", label: "White noise", labelBn: "হোয়াইট নয়েজ", emoji: "⚪" },
    ],
  },
  {
    title: "Nature", titleBn: "প্রকৃতি",
    sounds: [
      { id: "birds", label: "Birds", labelBn: "পাখি", emoji: "🐦" },
      { id: "frogs", label: "Frogs", labelBn: "ব্যাঙ", emoji: "🐸" },
      { id: "crickets", label: "Crickets", labelBn: "ঝিঁঝিঁ পোকা", emoji: "🦗" },
      { id: "owl", label: "Owl", labelBn: "পেঁচা", emoji: "🦉" },
      { id: "cicadas", label: "Cicadas", labelBn: "সিকাডা", emoji: "🌳" },
      { id: "woodpecker", label: "Woodpecker", labelBn: "কাঠঠোকরা", emoji: "🪵" },
      { id: "cuckoo", label: "Cuckoo", labelBn: "কোকিল", emoji: "🕊️" },
    ],
  },
];
