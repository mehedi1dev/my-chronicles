// Games shown under Other → Games. Each game loads only when it's opened.
// controls: "dpad" (4 arrows), "leftright" (2 arrows) or null (tap/click game).
import { lazy } from "react";
import { Grid3x3, Brain, Hand, Worm, Ghost, Square, Bike } from "lucide-react";

export const GAME_CATEGORIES = ["All", "3D", "Arcade", "Puzzle", "Classic"];
// Bangla display labels for the categories (the English values are used for filtering).
export const GAME_CATEGORIES_BN = { All: "সব", "3D": "থ্রিডি", Arcade: "আর্কেড", Puzzle: "পাজল", Classic: "ক্লাসিক" };

export const games = [
  {
    id: "dhaka-ride", title: "Dhaka Ride", titleBn: "ঢাকা রাইড", category: "3D", icon: Bike, color: "var(--tx-amber)", wide: true,
    desc: "Ride across all of Dhaka District in 3D: bicycle, motorbike, helicopter or metro, with 58 missions.",
    descBn: "থ্রিডিতে পুরো ঢাকা জেলা ঘুরে বেড়ান: সাইকেল, মোটরবাইক, হেলিকপ্টার বা মেট্রোয়, সঙ্গে ৫৮টি মিশন।",
    howTo: ["W A S D or arrow keys to ride, Shift to go faster", "V changes the ride: bicycle, motorbike, car, helicopter, jet plane, or a hero: Titan and Jet Suit", "E gets off to walk, back on, or into a metro station", "As a hero, G uses your power: Titan smashes (F leaps), Jet Suit blasts where the marker points and walks after landing", "Space / X: helicopter up / down; Space jumps on foot", "1–4 start a nearby mission, J lists all missions", "H for the bell or horn, C changes the camera", "Drag or click the small map to look around or jump. On a phone, the joystick moves you in any direction"],
    howToBn: ["চালাতে W A S D বা অ্যারো কী, দ্রুত যেতে Shift", "V দিয়ে বাহন বদলান: সাইকেল, মোটরবাইক, গাড়ি, হেলিকপ্টার, জেট প্লেন, বা হিরো: টাইটান ও জেট স্যুট", "E দিয়ে নেমে হাঁটুন, আবার উঠুন বা মেট্রো স্টেশনে ঢুকুন", "হিরো হলে G-তে শক্তি: টাইটান মাটিতে আঘাত করে (F-এ বড় লাফ), জেট স্যুট নিশানা বরাবর ব্লাস্ট ছোড়ে আর নামার পর হাঁটে", "Space / X: হেলিকপ্টার ওপরে / নিচে; হাঁটার সময় Space-এ লাফ", "১–৪ দিয়ে কাছের মিশন শুরু, J-তে সব মিশন", "H-এ বেল বা হর্ন, C-তে ক্যামেরা বদল", "ছোট ম্যাপ টেনে চারপাশ দেখুন বা ক্লিক করে সেখানে যান; ফোনে জয়স্টিক দিয়ে যেকোনো দিকে চলুন"],
    controls: null, Component: lazy(() => import("../components/games/DhakaRide")),
  },
  {
    id: "snake", title: "Snake", category: "Arcade", icon: Worm, color: "var(--tx-teal)",
    desc: "Eat, grow, and don't bite your own tail.",
    descBn: "খাও, বড় হও — আর নিজের লেজে কামড় দিও না।",
    howTo: ["Arrow keys or WASD to steer", "Each snack makes you longer", "Hit a wall or yourself and it's over"],
    howToBn: ["Arrow key বা WASD দিয়ে দিক বদলান", "প্রতিটি খাবারে সাপ আরও লম্বা হয়", "দেয়ালে বা নিজের গায়ে ধাক্কা লাগলেই খেলা শেষ"],
    controls: "dpad", Component: lazy(() => import("../components/games/Snake")),
  },
  {
    id: "dx-ball", title: "DX-Ball", category: "Arcade", icon: Square, color: "var(--tx-coral)",
    desc: "Classic brick breaker — keep the ball alive.",
    descBn: "ক্লাসিক ইট-ভাঙা খেলা — বলটাকে পড়ে যেতে দেবেন না।",
    howTo: ["Move the paddle with ← → or your mouse", "Bounce the ball to break every brick", "Don't let the ball fall"],
    howToBn: ["← → বা মাউস দিয়ে প্যাডেল সরান", "বল ফিরিয়ে দিয়ে সব ইট ভেঙে ফেলুন", "বলটা যেন নিচে না পড়ে"],
    controls: "leftright", Component: lazy(() => import("../components/games/BreakoutBall")),
  },
  {
    id: "pac-chase", title: "Pac-Chase", category: "Arcade", icon: Ghost, color: "var(--tx-amber)",
    desc: "Gobble the dots before the ghost catches you.",
    descBn: "ভূত ধরে ফেলার আগেই সব ডট খেয়ে ফেলুন।",
    howTo: ["Arrow keys or WASD to move", "Eat every dot to win", "Stay away from the ghost"],
    howToBn: ["Arrow key বা WASD দিয়ে চলুন", "জিততে হলে সব ডট খেতে হবে", "ভূত থেকে দূরে থাকুন"],
    controls: "dpad", Component: lazy(() => import("../components/games/PacChase")),
  },
  {
    id: "memory-match", title: "Memory Match", category: "Puzzle", icon: Brain, color: "var(--tx-violet)",
    desc: "Flip cards and find all the pairs.",
    descBn: "কার্ড উল্টে সব জোড়া খুঁজে বের করুন।",
    howTo: ["Tap a card to flip it", "Find two that match", "Clear the board in as few moves as possible"],
    howToBn: ["কার্ডে ট্যাপ করে উল্টান", "একই রকম দুটো কার্ড খুঁজুন", "যত কম চালে সম্ভব বোর্ড ফাঁকা করুন"],
    controls: null, Component: lazy(() => import("../components/games/MemoryMatch")),
  },
  {
    id: "tic-tac-toe", title: "Tic-Tac-Toe", category: "Classic", icon: Grid3x3, color: "var(--tx-amber)",
    desc: "Three in a row against an unbeatable computer.",
    descBn: "অজেয় কম্পিউটারের বিরুদ্ধে পরপর তিনটি মেলান।",
    howTo: ["You play X — tap a square", "Block the computer's lines", "It never loses — a draw is a victory!"],
    howToBn: ["আপনি X — যেকোনো ঘরে ট্যাপ করুন", "কম্পিউটারের লাইন আটকে দিন", "ও কখনো হারে না — ড্র করাই আসল জয়!"],
    controls: null, Component: lazy(() => import("../components/games/TicTacToe")),
  },
  {
    id: "rock-paper-scissors", title: "Rock Paper Scissors", category: "Classic", icon: Hand, color: "var(--tx-coral)",
    desc: "The classic hand game, best of luck.",
    descBn: "চিরচেনা হাতের খেলা — শুভকামনা রইল।",
    howTo: ["Pick rock, paper or scissors", "Rock beats scissors, scissors beat paper, paper beats rock"],
    howToBn: ["Rock, Paper বা Scissors বেছে নিন", "Rock হারায় Scissors-কে, Scissors হারায় Paper-কে, Paper হারায় Rock-কে"],
    controls: null, Component: lazy(() => import("../components/games/RockPaperScissors")),
  },
];

export const findGame = (id) => games.find((g) => g.id === id);
