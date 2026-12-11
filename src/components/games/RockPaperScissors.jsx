import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useT } from "../../i18n";

const CHOICES = [
  { id: "rock", label: "Rock", labelBn: "পাথর", emoji: "🪨", beats: "scissors" },
  { id: "paper", label: "Paper", labelBn: "কাগজ", emoji: "📄", beats: "rock" },
  { id: "scissors", label: "Scissors", labelBn: "কাঁচি", emoji: "✂️", beats: "paper" },
];

const RESULTS = {
  tie: ["It's a tie!", "টাই হয়েছে!"],
  win: ["You win this round! 🎉", "এই রাউন্ড আপনার! 🎉"],
  lose: ["CPU wins this round.", "এই রাউন্ড CPU-র।"],
};

export default function RockPaperScissors() {
  const t = useT();
  const [me, setMe] = useState(null);
  const [cpu, setCpu] = useState(null);
  const [score, setScore] = useState({ me: 0, cpu: 0 });
  const [result, setResult] = useState("");

  const play = (choice) => {
    const cpuChoice = CHOICES[Math.floor(Math.random() * 3)];
    setMe(choice);
    setCpu(cpuChoice);
    if (choice.id === cpuChoice.id) {
      setResult("tie");
    } else if (choice.beats === cpuChoice.id) {
      setResult("win");
      setScore((s) => ({ ...s, me: s.me + 1 }));
    } else {
      setResult("lose");
      setScore((s) => ({ ...s, cpu: s.cpu + 1 }));
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 flex gap-8 font-mono text-sm">
        <span>{t("You", "আপনি")}: <b>{t.num(score.me)}</b></span>
        <span>CPU: <b>{t.num(score.cpu)}</b></span>
      </div>

      <div className="mb-6 flex h-20 items-center gap-8 text-4xl">
        <AnimatePresence mode="wait">
          {me && (
            <motion.span key={me.id + "me"} initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }}>
              {me.emoji}
            </motion.span>
          )}
        </AnimatePresence>
        <span className="text-sm opacity-40">{t("vs", "বনাম")}</span>
        <AnimatePresence mode="wait">
          {cpu && (
            <motion.span key={cpu.id + "cpu"} initial={{ scale: 0, rotate: 30 }} animate={{ scale: 1, rotate: 0 }}>
              {cpu.emoji}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {result && <p className="mb-5 text-sm opacity-75">{t(...RESULTS[result])}</p>}

      <div className="flex gap-3">
        {CHOICES.map((c) => (
          <motion.button
            key={c.id}
            whileHover={{ y: -4, scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => play(c)}
            aria-label={t.tr(c, "label")}
            title={t.tr(c, "label")}
            className="flex h-16 w-16 items-center justify-center rounded-2xl border border-current/15 bg-current/5 text-2xl"
          >
            {c.emoji}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
