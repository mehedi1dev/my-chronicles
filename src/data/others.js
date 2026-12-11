// Registry for the "Extras" menu. Every entry becomes a card on /extras AND a
// route automatically (see App.jsx). To add a new feature:
//   1. Create the page in src/pages/others/ (wrap it in <ToolPage> for the header + back button).
//   2. Add an entry below.
//   (Its page is pre-rendered and added to the sitemap automatically at build time.)
import { lazy } from "react";
import { CalendarDays, Coins, Gamepad2, Ruler, Moon, AlarmClock, KeyRound, FileText, Keyboard, QrCode, Cake, HeartPulse, Disc3, ImageDown, Palette, Scale } from "lucide-react";

export const OTHER_GROUPS = ["Bangladesh", "Everyday", "Productivity", "Fun", "Developer"];

// Display names for the groups (the English keys above stay as-is for logic).
export const GROUP_LABELS = {
  Bangladesh: { en: "Bangladesh", bn: "বাংলাদেশ" },
  Everyday: { en: "Everyday", bn: "দৈনন্দিন" },
  Fun: { en: "Fun", bn: "মজার জিনিস" },
  Productivity: { en: "Productivity", bn: "Productivity" },
  Developer: { en: "Developer", bn: "Developer টুলস" },
  Games: { en: "Games", bn: "গেমস" },
};

export const otherFeatures = [
  {
    id: "calendar", group: "Bangladesh", title: "Calendar", titleBn: "ক্যালেন্ডার", icon: CalendarDays, color: "var(--tx-coral)",
    desc: "A Bangladesh government holiday based calendar — English, Bangla & Hijri dates, a date converter and PDF export.",
    descBn: "বাংলাদেশ সরকারি ছুটির তালিকাভিত্তিক ক্যালেন্ডার — ইংরেজি, বাংলা ও হিজরি তারিখ, তারিখ রূপান্তর আর PDF export সহ।",
    path: "/extras/calendar", Component: lazy(() => import("../pages/others/Calendar")),
  },
  {
    id: "sehri-iftar", group: "Bangladesh", title: "Sehri & Iftar", titleBn: "সেহরি ও ইফতার", icon: Moon, color: "var(--tx-teal)",
    desc: "Every day of the year for all divisions — Ramadan highlighted, live countdown.",
    descBn: "সব বিভাগের জন্য সারা বছরের প্রতিদিনের সময়সূচি — রমজান হাইলাইট করা, সাথে লাইভ কাউন্টডাউন।",
    path: "/extras/sehri-iftar", Component: lazy(() => import("../pages/others/RamadanTimetable")),
  },
  {
    id: "land", group: "Bangladesh", title: "Land Converter", titleBn: "জমির মাপ রূপান্তর", icon: Ruler, color: "var(--tx-violet)",
    desc: "Decimal, katha, bigha, acre, square feet and more.",
    descBn: "শতাংশ, কাঠা, বিঘা, একর, বর্গফুট সহ আরও অনেক একক।",
    path: "/extras/land-converter", Component: lazy(() => import("../pages/others/LandConverter")),
  },
  {
    id: "age", group: "Everyday", title: "Age Calculator", titleBn: "বয়স ক্যালকুলেটর", icon: Cake, color: "var(--tx-amber)",
    desc: "Exact age in years, months and days, the next birthday — and your birthday in Bangla and Hijri dates.",
    descBn: "বছর, মাস, দিনে সঠিক বয়স, পরের জন্মদিন — আর বাংলা ও হিজরি তারিখে আপনার জন্মদিন।",
    path: "/extras/age-calculator", Component: lazy(() => import("../pages/others/AgeCalculator")),
  },
  {
    id: "bmi", group: "Everyday", title: "BMI & Health", titleBn: "BMI ও স্বাস্থ্য", icon: HeartPulse, color: "var(--tx-coral)",
    desc: "Body mass index with the healthy range, plus daily water and calorie estimates.",
    descBn: "স্বাস্থ্যকর সীমা সহ BMI, সাথে প্রতিদিনের পানি আর ক্যালরির আনুমানিক হিসাব।",
    path: "/extras/bmi-calculator", Component: lazy(() => import("../pages/others/BmiCalculator")),
  },
  {
    id: "games", group: "Fun", title: "Games", titleBn: "গেমস", icon: Gamepad2, color: "var(--tx-violet)",
    desc: "Snake, DX-Ball, Pac-Chase and more — playable on mobile too.",
    descBn: "Snake, DX-Ball, Pac-Chase সহ আরও অনেক — মোবাইলেও খেলা যায়।",
    path: "/extras/games", Component: lazy(() => import("../pages/others/GamesLobby")),
  },
  {
    id: "coin-flip", group: "Fun", title: "Coin Flip", titleBn: "কয়েন টস", icon: Coins, color: "var(--tx-amber)",
    desc: "Heads or tails with a 3D coin — or let it decide for you.",
    descBn: "3D কয়েনে হেড না টেল — দ্বিধায় থাকলে সিদ্ধান্তটা কয়েনকেই নিতে দিন।",
    path: "/extras/coin-flip", Component: lazy(() => import("../pages/others/CoinFlip")),
  },
  {
    id: "spin-wheel", group: "Fun", title: "Spin the Wheel", titleBn: "চাকা ঘোরান", icon: Disc3, color: "var(--tx-teal)",
    desc: "Who pays for tea? What's for lunch? Add names, spin, and let the wheel decide.",
    descBn: "চায়ের বিল কে দেবে? দুপুরে কী খাবেন? নাম লিখুন, চাকা ঘোরান — সিদ্ধান্ত চাকার।",
    path: "/extras/spin-wheel", Component: lazy(() => import("../pages/others/SpinWheel")),
  },
  {
    id: "typing", group: "Fun", title: "Typing Speed Test", titleBn: "টাইপিং স্পিড টেস্ট", icon: Keyboard, color: "var(--tx-coral)",
    desc: "WPM and accuracy in English or Bangla.",
    descBn: "ইংরেজি বা বাংলায় আপনার WPM আর accuracy মেপে দেখুন।",
    path: "/extras/typing-test", Component: lazy(() => import("../pages/others/TypingTest")),
  },
  {
    id: "focus-clock", group: "Productivity", title: "Focus Clock", titleBn: "ফোকাস ঘড়ি", icon: AlarmClock, color: "var(--tx-coral)",
    desc: "Pomodoro timer, stopwatch with laps and countdown timer — full screen, with nature sounds.",
    descBn: "Pomodoro টাইমার, ল্যাপ সহ স্টপওয়াচ আর কাউন্টডাউন টাইমার — ফুল স্ক্রিন, সাথে প্রকৃতির শব্দ।",
    path: "/extras/focus-clock", Component: lazy(() => import("../pages/others/FocusClock")),
  },
  {
    id: "decision", group: "Productivity", title: "Decision Helper", titleBn: "সিদ্ধান্ত সহায়ক", icon: Scale, color: "var(--tx-violet)",
    desc: "Weighted pros and cons: list what matters, score each option, see the winner.",
    descBn: "ভালো-মন্দের ওজনদার হিসাব: কী জরুরি লিখুন, প্রতিটি বিকল্পকে নম্বর দিন, বিজয়ী দেখুন।",
    path: "/extras/decision-helper", Component: lazy(() => import("../pages/others/DecisionMatrix")),
  },
  {
    id: "qr", group: "Productivity", title: "QR Code Generator", titleBn: "QR কোড জেনারেটর", icon: QrCode, color: "var(--tx-teal)",
    desc: "Links, WiFi, contact cards and WhatsApp — PNG or SVG.",
    descBn: "লিংক, WiFi, কন্টাক্ট কার্ড আর WhatsApp — PNG বা SVG হিসেবে।",
    path: "/extras/qr-code", Component: lazy(() => import("../pages/others/QrGenerator")),
  },
  {
    id: "password", group: "Developer", title: "Password & UUID", titleBn: "পাসওয়ার্ড ও UUID", icon: KeyRound, color: "var(--tx-amber)",
    desc: "Strong passwords, UUIDs and short IDs, generated securely.",
    descBn: "নিরাপদভাবে তৈরি শক্তিশালী পাসওয়ার্ড, UUID আর ছোট ID।",
    path: "/extras/password-generator", Component: lazy(() => import("../pages/others/PasswordGenerator")),
  },
  {
    id: "markdown", group: "Developer", title: "Markdown Editor", titleBn: "Markdown এডিটর", icon: FileText, color: "var(--tx-violet)",
    desc: "Live preview, toolbar, export to .md or .html.",
    descBn: "লাইভ প্রিভিউ, টুলবার আর .md বা .html হিসেবে export।",
    path: "/extras/markdown-editor", Component: lazy(() => import("../pages/others/MarkdownEditor")),
  },
  {
    id: "image-compressor", group: "Developer", title: "Image Compressor", titleBn: "ছবি কমপ্রেসর", icon: ImageDown, color: "var(--tx-teal)",
    desc: "Shrink and resize JPG, PNG and WebP right in your browser — nothing is uploaded.",
    descBn: "JPG, PNG আর WebP ছবি ব্রাউজারেই ছোট ও রিসাইজ করুন — কিছুই আপলোড হয় না।",
    path: "/extras/image-compressor", Component: lazy(() => import("../pages/others/ImageCompressor")),
  },
  {
    id: "color", group: "Developer", title: "Color & Contrast", titleBn: "রং ও কনট্রাস্ট", icon: Palette, color: "var(--tx-coral)",
    desc: "HEX, RGB and HSL, a palette from any color, and a WCAG contrast checker.",
    descBn: "HEX, RGB আর HSL, যেকোনো রং থেকে প্যালেট, আর WCAG কনট্রাস্ট চেকার।",
    path: "/extras/color-contrast", Component: lazy(() => import("../pages/others/ColorContrast")),
  },
];
