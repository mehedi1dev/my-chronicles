import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Timer, Target, Zap, Trophy, Keyboard } from "lucide-react";
import ToolPage from "../../components/ui/ToolPage";
import GlassCard from "../../components/ui/GlassCard";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { useT } from "../../i18n";

const WORDS = {
  en: "the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us problem first tool second result always coffee code build ship design fix test learn idea team clear simple fast small world great place right still hand high keep last long little own part point same small start tell try turn while home life water room mother area money story fact month lot study book eye job word business issue side kind head house service friend father power hour game line end member law car city community name president team minute idea kid body information back parent face others level office door health person art war history party result change morning reason research girl guy moment air teacher force education".split(" "),
  bn: "আমি তুমি সে আমরা তোমরা তারা এই সেই কাজ সময় দিন রাত সকাল বিকাল আজ কাল বাংলা দেশ মানুষ জীবন ভালো নতুন পুরনো বড় ছোট সুন্দর পানি আকাশ নদী গাছ ফুল পাখি বই খাতা কলম স্কুল বাড়ি পরিবার বন্ধু মা বাবা ভাই বোন শহর গ্রাম রাস্তা গান খেলা চা কফি ভাত মাছ খাবার কথা ভাষা স্বপ্ন আশা চেষ্টা সমস্যা সমাধান প্রথম শেষ সবসময় কখনো অনেক কম বেশি এখন পরে আগে কেন কিভাবে কোথায় যদি তাহলে কিন্তু এবং অথবা হাসি আলো ছায়া মেঘ বৃষ্টি রোদ শীত গরম বসন্ত চাঁদ সূর্য তারা".split(" "),
};

const DURATIONS = [15, 30, 60, 120];

function makeText(lang, count = 120) {
  const list = WORDS[lang];
  return Array.from({ length: count }, () => list[Math.floor(Math.random() * list.length)]).join(" ");
}

export default function TypingTest() {
  const t = useT();
  // Bangla page starts with Bangla words; English page with English.
  const [lang, setLang] = useState(t.lang === "bn" ? "bn" : "en");
  const [duration, setDuration] = useState(30);
  // Start with a fixed word order (identical in the pre-rendered HTML), then shuffle after load.
  const [text, setText] = useState(() => WORDS[t.lang === "bn" ? "bn" : "en"].slice(0, 120).join(" "));
  const [shuffled, setShuffled] = useState(false); // hidden until shuffled, so the swap causes no layout shift
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setText(makeText(lang)); setShuffled(true); }, []);
  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useLocalStorage("typing-best", {});
  const input = useRef(null);
  const box = useRef(null);
  const caret = useRef(null);

  // Site language switched (no reload): follow it, unless a test is running.
  const siteLang = t.lang === "bn" ? "bn" : "en";
  const prevSiteLang = useRef(siteLang);
  useEffect(() => {
    if (prevSiteLang.current === siteLang) return;
    prevSiteLang.current = siteLang;
    if (startedAt) return;
    setLang(siteLang);
    setText(makeText(siteLang));
    setTyped("");
    setFinished(false);
  }, [siteLang, startedAt]);

  const reset = (nextLang = lang) => {
    setText(makeText(nextLang));
    setTyped("");
    setStartedAt(null);
    setFinished(false);
    requestAnimationFrame(() => input.current?.focus());
  };

  useEffect(() => {
    if (!startedAt || finished) return;
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [startedAt, finished]);

  const elapsed = startedAt ? Math.min(duration, (now - startedAt) / 1000) : 0;
  const remaining = Math.ceil(duration - elapsed);

  const correct = useMemo(() => [...typed].filter((c, i) => c === text[i]).length, [typed, text]);
  const minutes = Math.max(elapsed, 1) / 60;
  const wpm = startedAt ? Math.round(correct / 5 / minutes) : 0;
  const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100;
  const key = `${lang}-${duration}`;

  useEffect(() => {
    if (startedAt && !finished && elapsed >= duration) {
      setFinished(true);
      if (wpm > (best[key] || 0)) setBest({ ...best, [key]: wpm });
    }
  }, [elapsed, duration, startedAt, finished, wpm, best, key, setBest]);

  // Keep the current line in view.
  useEffect(() => {
    if (caret.current && box.current) {
      box.current.scrollTop = Math.max(0, caret.current.offsetTop - box.current.offsetTop - 44);
    }
  }, [typed]);

  const onType = (e) => {
    if (finished) return;
    const v = e.target.value.slice(0, text.length);
    if (!startedAt && v.length) {
      setStartedAt(Date.now());
      setNow(Date.now());
    }
    setTyped(v);
  };

  return (
    <ToolPage
      name={t("Typing", "টাইপিং")}
      title={t("Typing speed test", "টাইপিং স্পিড টেস্ট")}
      subtitle={t("How fast can you type? Pick a time, start typing, and see your words per minute and accuracy — in English or Bangla.", "আপনি কত দ্রুত টাইপ করতে পারেন? সময় বেছে নিন, টাইপ শুরু করুন, আর দেখুন প্রতি মিনিটে কত শব্দ (WPM) ও কতটা নির্ভুল — ইংরেজি বা বাংলায়।")}
      seoTitle={t("Typing Speed Test — English & Bangla", "বাংলা ও ইংরেজি টাইপিং স্পিড টেস্ট")}
      seoDescription={t("Free typing speed test in English and Bangla: measure words per minute (WPM) and accuracy in 15, 30, 60 or 120 seconds.", "ফ্রি বাংলা ও ইংরেজি টাইপিং স্পিড টেস্ট: ১৫, ৩০, ৬০ বা ১২০ সেকেন্ডে আপনার টাইপিং গতি (WPM) আর নির্ভুলতা মেপে দেখুন — Avro বা Bijoy দিয়েও।")}
      width="max-w-4xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-full border border-current/15 p-1">
          {[["en", t("English", "ইংরেজি")], ["bn", "বাংলা"]].map(([id, label]) => (
            <button
              key={id}
              onClick={() => { setLang(id); reset(id); }}
              aria-pressed={lang === id}
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${lang === id ? "bg-[var(--color-amber)] text-[var(--color-ink)]" : "opacity-70 hover:bg-current/10"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex gap-1 rounded-full border border-current/15 p-1">
          {DURATIONS.map((d) => (
            <button
              key={d}
              onClick={() => { setDuration(d); reset(); }}
              aria-pressed={duration === d}
              className={`rounded-full px-3 py-1.5 font-mono text-xs ${duration === d ? "bg-[var(--color-amber)] text-[var(--color-ink)]" : "opacity-70 hover:bg-current/10"}`}
            >
              {t(`${d}s`, `${t.num(d)} সে.`)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { icon: Timer, label: t("Time left", "বাকি সময়"), value: t(`${startedAt ? remaining : duration}s`, `${t.num(startedAt ? remaining : duration)} সে.`) },
          { icon: Zap, label: "WPM", value: t.num(wpm) },
          { icon: Target, label: t("Accuracy", "নির্ভুলতা"), value: `${t.num(accuracy)}%` },
          { icon: Trophy, label: t(`Best (${duration}s)`, `সেরা (${t.num(duration)} সে.)`), value: best[key] ? t.num(best[key]) : "—" },
        ].map((s) => (
          <GlassCard key={s.label} className="border-current/10 p-4">
            <s.icon size={15} className="opacity-50" />
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">{s.value}</p>
            <p className="text-xs opacity-60">{s.label}</p>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="relative mt-4 cursor-text border-current/10 p-6" onClick={() => input.current?.focus()}>
        <div ref={box} className={`h-[132px] overflow-hidden text-xl leading-[44px] transition-opacity duration-300 ${shuffled ? "opacity-100" : "opacity-0"} ${lang === "bn" ? "" : "font-mono"}`}>
          {[...text].map((ch, i) => {
            let cls = "opacity-35";
            if (i < typed.length) cls = typed[i] === ch ? "opacity-100" : "rounded-sm bg-[var(--color-coral)]/25 text-[var(--color-coral)]";
            return (
              <span key={i} ref={i === typed.length ? caret : undefined} className={`${cls} ${i === typed.length ? "border-l-2 border-[var(--color-amber)]" : ""}`}>
                {ch}
              </span>
            );
          })}
        </div>
        <textarea
          ref={input}
          value={typed}
          onChange={onType}
          autoFocus
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck="false"
          aria-label={t("Type the text here", "এখানে লেখাটি টাইপ করুন")}
          className="absolute inset-0 h-full w-full resize-none opacity-0"
        />
        {!startedAt && (
          <p className="mt-3 flex items-center gap-1.5 text-xs opacity-55">
            <Keyboard size={13} /> {t("Start typing to begin — the timer starts on your first key.", "টাইপ করলেই শুরু — প্রথম কি চাপার সাথে সাথে টাইমার চালু হবে।")}
            {lang === "bn" && t(" Use your Bangla keyboard (Avro, Bijoy or phone).", " বাংলা কি-বোর্ড ব্যবহার করুন (Avro, Bijoy বা ফোনের কি-বোর্ড)।")}
          </p>
        )}
      </GlassCard>

      {finished && (
        <GlassCard className="mt-4 flex flex-wrap items-center justify-between gap-4 border-current/10 p-5">
          <div>
            <p className="font-display text-xl font-semibold">{t(`${wpm} WPM · ${accuracy}% accuracy`, `${t.num(wpm)} WPM · ${t.num(accuracy)}% নির্ভুল`)}</p>
            <p className="text-sm opacity-65">
              {wpm >= (best[key] || 0) ? t("New personal best! 🎉", "নতুন ব্যক্তিগত রেকর্ড! 🎉") : t(`Your best is ${best[key]} WPM.`, `আপনার সেরা ${t.num(best[key])} WPM।`)}{" "}
              {wpm >= 60
                ? t("That's faster than most developers.", "বেশিরভাগ ডেভেলপারের চেয়েও দ্রুত!")
                : wpm >= 40
                  ? t("Solid, above-average speed.", "বেশ ভালো — গড়ের চেয়ে বেশি গতি।")
                  : t("Keep practising — it climbs fast.", "অনুশীলন চালিয়ে যান — গতি দ্রুতই বাড়বে।")}
            </p>
          </div>
          <button onClick={() => reset()} className="flex items-center gap-1.5 rounded-full bg-[var(--color-amber)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink)]">
            <RotateCcw size={14} /> {t("Try again", "আবার চেষ্টা করুন")}
          </button>
        </GlassCard>
      )}

      {!finished && startedAt && (
        <button onClick={() => reset()} className="mt-4 flex items-center gap-1.5 rounded-full border border-current/15 px-4 py-2 text-xs hover:bg-current/10">
          <RotateCcw size={12} /> {t("Restart", "আবার শুরু")}
        </button>
      )}
    </ToolPage>
  );
}
