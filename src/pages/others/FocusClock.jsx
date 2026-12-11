import { useCallback, useEffect, useRef, useState } from "react";
import {
  Play, Pause, RotateCcw, SkipForward, Coffee, Brain, Volume2, VolumeX, Minus, Plus,
  Maximize2, Minimize2, Flag, Timer as TimerIcon, Watch, BellOff,
} from "lucide-react";
import ToolPage from "../../components/ui/ToolPage";
import GlassCard from "../../components/ui/GlassCard";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import FocusSounds from "../../components/ui/FocusSounds";
import { useT } from "../../i18n";

// Focus Clock: Pomodoro, stopwatch and countdown timer in one place, each with
// a full-screen view. Every clock ticks from fixed timestamps (Date.now / rAF),
// so it never drifts, even in a background tab.

const TABS = [
  { id: "pomodoro", label: "Pomodoro", labelBn: "Pomodoro", icon: Brain },
  { id: "stopwatch", label: "Stopwatch", labelBn: "স্টপওয়াচ", icon: Watch },
  { id: "timer", label: "Timer", labelBn: "টাইমার", icon: TimerIcon },
];

const pad = (n) => String(n).padStart(2, "0");
const mmss = (s) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
const hms = (s) => (s >= 3600 ? `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}` : mmss(s));
// Stopwatch: 00:00.00, with hours once it passes an hour.
const swFormat = (ms) => {
  const cs = Math.floor(ms / 10) % 100;
  const s = Math.floor(ms / 1000);
  return `${hms(s)}.${pad(cs)}`;
};

// Short three-note chime via Web Audio — no audio files needed.
function chime(notes = [660, 880, 1046]) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const t = ctx.currentTime + i * 0.18;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      osc.start(t);
      osc.stop(t + 0.45);
    });
    setTimeout(() => ctx.close(), 1500);
  } catch {
    /* audio unavailable */
  }
}

// ---------- full-screen stage ----------
// "Full screen" = a fixed overlay over the whole page, plus the browser's real
// full-screen mode where it's available (not on iPhone — the overlay still works).
function useFullscreen() {
  const [full, setFull] = useState(false);
  const enter = useCallback(() => {
    setFull(true);
    document.documentElement.requestFullscreen?.().catch(() => {});
  }, []);
  const exit = useCallback(() => {
    setFull(false);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  }, []);
  useEffect(() => {
    if (!full) return;
    const onChange = () => { if (!document.fullscreenElement) setFull(false); };
    const onKey = (e) => { if (e.key === "Escape") exit(); };
    document.addEventListener("fullscreenchange", onChange);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [full, exit]);
  return { full, enter, exit };
}

function Stage({ full, onEnter, onExit, alert = false, children }) {
  const t = useT();
  const toggle = (
    <button
      onClick={full ? onExit : onEnter}
      aria-label={full ? t("Exit full screen", "ফুল স্ক্রিন বন্ধ করুন") : t("Full screen", "ফুল স্ক্রিন")}
      title={full ? t("Exit full screen (Esc)", "ফুল স্ক্রিন বন্ধ (Esc)") : t("Full screen", "ফুল স্ক্রিন")}
      className={`absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
        alert ? "border-white/40 text-white hover:bg-white/15" : "border-current/15 hover:bg-current/10"
      }`}
    >
      {full ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
    </button>
  );
  if (full) {
    return (
      <div
        className={`fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-auto p-6 transition-colors duration-300 ${
          alert ? "text-white" : "bg-[var(--color-paper)] text-[var(--color-ink)] dark:bg-[var(--color-ink)] dark:text-[var(--color-paper)]"
        }`}
        style={alert ? { background: "#dc2626" } : undefined}
        role="dialog"
        aria-modal="true"
      >
        {toggle}
        {children}
      </div>
    );
  }
  return (
    <GlassCard
      className={`relative flex min-w-0 flex-col items-center border-current/10 p-4 pt-14 transition-colors duration-300 sm:p-8 sm:pt-14 ${alert ? "text-white" : ""}`}
      style={alert ? { background: "#dc2626" } : undefined}
    >
      {toggle}
      {children}
    </GlassCard>
  );
}

// Ring used by Pomodoro and Timer.
function Ring({ progress, color, full, children }) {
  const R = 120;
  const C = 2 * Math.PI * R;
  return (
    <div className={`relative ${full ? "h-[min(78vw,70vh)] w-[min(78vw,70vh)]" : "h-56 w-56 sm:h-72 sm:w-72"}`}>
      <svg viewBox="0 0 280 280" className="h-full w-full -rotate-90">
        <circle cx="140" cy="140" r={R} fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="12" />
        <circle
          cx="140" cy="140" r={R} fill="none" stroke={color} strokeWidth="12" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - Math.min(1, Math.max(0, progress)))}
          style={{ transition: "stroke-dashoffset 0.3s linear" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

const RoundBtn = ({ onClick, label, children, disabled, light }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    title={label}
    className={`flex h-12 w-12 items-center justify-center rounded-full border transition-colors disabled:opacity-30 ${
      light ? "border-white/40 hover:bg-white/15" : "border-current/15 hover:bg-current/10"
    }`}
  >
    {children}
  </button>
);

const MainBtn = ({ onClick, color, children, light }) => (
  <button
    onClick={onClick}
    className={`flex h-14 min-w-[9rem] items-center justify-center gap-2 rounded-full px-6 font-semibold shadow-lg transition-transform hover:scale-105 sm:px-8 ${
      light ? "bg-white text-[#b91c1c]" : "text-white"
    }`}
    style={light ? undefined : { background: color }}
  >
    {children}
  </button>
);

// ======================= Pomodoro =======================
const MODES = {
  focus: { label: "Focus", labelBn: "ফোকাস", color: "var(--tx-coral)", icon: Brain },
  short: { label: "Short break", labelBn: "ছোট বিরতি", color: "var(--tx-teal)", icon: Coffee },
  long: { label: "Long break", labelBn: "লম্বা বিরতি", color: "var(--tx-violet)", icon: Coffee },
};
const DEFAULT_MINUTES = { focus: 25, short: 5, long: 15 };
const todayKey = () => new Date().toISOString().slice(0, 10);

function PomodoroPanel({ fs, sound, setSound }) {
  const t = useT();
  const [minutes, setMinutes] = useLocalStorage("pomodoro-minutes", DEFAULT_MINUTES);
  const [log, setLog] = useLocalStorage("pomodoro-log", {});
  const [mode, setMode] = useState("focus");
  const [left, setLeft] = useState(minutes.focus * 60);
  const [running, setRunning] = useState(false);
  const [round, setRound] = useState(0); // focus sessions finished in this cycle
  const endAt = useRef(null);

  // Saved lengths load just after mount — reset the idle clock to match them.
  useEffect(() => {
    if (!running) setLeft(minutes[mode] * 60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minutes]);

  const total = minutes[mode] * 60;
  // "Today" depends on the visitor's clock, so it's only read after mount.
  const [todayStr, setTodayStr] = useState(null);
  useEffect(() => setTodayStr(todayKey()), []);
  const today = (todayStr && log[todayStr]) || 0;

  const switchMode = (m) => {
    setRunning(false);
    setMode(m);
    setLeft(minutes[m] * 60);
  };

  // Move to the next phase. Only a focus session that ran to the end counts.
  const finish = (completed) => {
    setRunning(false);
    if (mode === "focus") {
      const done = completed ? round + 1 : round;
      if (completed) {
        setRound(done);
        setLog((l) => ({ ...l, [todayKey()]: (l[todayKey()] || 0) + 1 }));
      }
      switchMode(completed && done % 4 === 0 ? "long" : "short");
    } else {
      switchMode("focus");
    }
  };
  const finishRef = useRef(finish);
  finishRef.current = finish;

  useEffect(() => {
    if (!running) return;
    endAt.current = Date.now() + left * 1000;
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) {
        clearInterval(id);
        if (sound) chime();
        finishRef.current(true);
      }
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  useEffect(() => {
    if (!running) return;
    const base = document.title;
    document.title = `${t.num(mmss(left))} · ${t.tr(MODES[mode], "label")}`;
    return () => { document.title = base; };
  }, [left, running, mode, t]);

  const adjust = (m, delta) => {
    const next = Math.min(90, Math.max(1, minutes[m] + delta));
    setMinutes({ ...minutes, [m]: next });
    if (m === mode && !running) setLeft(next * 60);
  };

  const meta = MODES[mode];

  const clock = (
    <Stage full={fs.full} onEnter={fs.enter} onExit={fs.exit}>
      <div className={`grid w-full grid-cols-3 gap-1 rounded-full border border-current/15 p-1 ${fs.full ? "max-w-md" : ""}`}>
        {Object.entries(MODES).map(([id, m]) => (
          <button
            key={id}
            onClick={() => switchMode(id)}
            aria-pressed={mode === id}
            className={`rounded-full py-1.5 text-xs font-medium transition-colors ${mode === id ? "text-white" : "opacity-70 hover:bg-current/10"}`}
            style={mode === id ? { background: m.color } : undefined}
          >
            {t.tr(m, "label")}
          </button>
        ))}
      </div>

      <div className="mt-8">
        <Ring progress={1 - left / total} color={meta.color} full={fs.full}>
          <meta.icon size={fs.full ? 30 : 22} style={{ color: meta.color }} />
          <p className={`mt-1 font-display font-bold tabular-nums ${fs.full ? "text-[min(16vw,14vh)] leading-none" : "text-5xl sm:text-6xl"}`}>{t.num(mmss(left))}</p>
          <p className="text-xs uppercase tracking-wide opacity-60">{t.tr(meta, "label")}</p>
        </Ring>
      </div>

      <div className="mt-8 flex items-center gap-3">
        <RoundBtn onClick={() => { setRunning(false); setLeft(total); }} label={t("Reset", "রিসেট")}><RotateCcw size={17} /></RoundBtn>
        <MainBtn onClick={() => setRunning((r) => !r)} color={meta.color}>
          {running ? <><Pause size={18} /> {t("Pause", "বিরতি দিন")}</> : <><Play size={18} /> {t("Start", "শুরু করুন")}</>}
        </MainBtn>
        <RoundBtn onClick={() => finish(false)} label={t("Skip to next", "পরেরটায় যান")}><SkipForward size={17} /></RoundBtn>
      </div>

      <div className="mt-6 flex items-center gap-2" aria-label={t("Rounds in this cycle", "এই চক্রের রাউন্ড")}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="h-2.5 w-2.5 rounded-full" style={{ background: i < round % 4 ? MODES.focus.color : "color-mix(in srgb, currentColor 15%, transparent)" }} />
        ))}
      </div>
    </Stage>
  );

  return (
    <div className="grid gap-5 md:grid-cols-[1fr_260px]">
      {clock}
      <div className="min-w-0 space-y-4">
        <GlassCard className="border-current/10 p-5 text-center">
          <p className="font-display text-4xl font-bold">{t.num(today)}</p>
          <p className="text-sm opacity-65">{t("focus sessions today", "আজকের ফোকাস সেশন")}</p>
          <p className="mt-1 text-xs opacity-60">≈ {t(`${today * minutes.focus} minutes of deep work`, `${t.num(today * minutes.focus)} মিনিট গভীর মনোযোগে কাজ`)} · ☕ × {t.num(Math.floor(today / 2))}</p>
        </GlassCard>

        <GlassCard className="border-current/10 p-5">
          <p className="mb-3 text-sm font-medium">{t("Lengths (minutes)", "সময়ের দৈর্ঘ্য (মিনিট)")}</p>
          {Object.entries(MODES).map(([id, m]) => (
            <div key={id} className="flex items-center justify-between py-1.5 text-sm">
              <span className="opacity-75">{t.tr(m, "label")}</span>
              <span className="flex items-center gap-2">
                <button onClick={() => adjust(id, -1)} aria-label={t(`Less ${m.label}`, `${m.labelBn} কমান`)} className="rounded-full p-1.5 hover:bg-current/10"><Minus size={13} /></button>
                <span className="w-6 text-center font-mono">{t.num(minutes[id])}</span>
                <button onClick={() => adjust(id, 1)} aria-label={t(`More ${m.label}`, `${m.labelBn} বাড়ান`)} className="rounded-full p-1.5 hover:bg-current/10"><Plus size={13} /></button>
              </span>
            </div>
          ))}
          <button onClick={() => setSound(!sound)} className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full border border-current/15 py-2 text-xs hover:bg-current/10">
            {sound ? <><Volume2 size={13} /> {t("End chime on", "শেষের চাইম চালু")}</> : <><VolumeX size={13} /> {t("End chime off", "শেষের চাইম বন্ধ")}</>}
          </button>
        </GlassCard>
      </div>
    </div>
  );
}

// ======================= Stopwatch =======================
function StopwatchPanel({ fs, active }) {
  const t = useT();
  const [elapsed, setElapsed] = useState(0); // ms
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState([]); // total ms at each lap
  const startedAt = useRef(0); // Date.now() minus time already on the clock

  useEffect(() => {
    if (!running) return;
    startedAt.current = Date.now() - elapsed;
    let raf;
    const loop = () => {
      setElapsed(Date.now() - startedAt.current);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const lap = () => setLaps((l) => [...l, elapsed]);
  const reset = () => { setRunning(false); setElapsed(0); setLaps([]); };

  // Keyboard (only while this tab is shown): Space start/stop, L lap, R reset.
  useEffect(() => {
    if (!active) return;
    const onKey = (e) => {
      if (/input|textarea|select/i.test(document.activeElement?.tagName)) return;
      if (e.code === "Space") { e.preventDefault(); setRunning((r) => !r); }
      else if (e.key === "l" || e.key === "L") { if (running) lap(); }
      else if (e.key === "r" || e.key === "R") { if (!running) reset(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const splits = laps.map((total, i) => total - (i ? laps[i - 1] : 0));
  const best = splits.length > 1 ? Math.min(...splits) : null;
  const worst = splits.length > 1 ? Math.max(...splits) : null;
  const currentLap = elapsed - (laps.length ? laps[laps.length - 1] : 0);

  return (
    <Stage full={fs.full} onEnter={fs.enter} onExit={fs.exit}>
      <p className={`font-display font-bold tabular-nums ${fs.full ? "text-[min(15vw,22vh)] leading-none" : "text-6xl sm:text-7xl"}`}>{t.num(swFormat(elapsed))}</p>
      {laps.length > 0 && (
        <p className="mt-2 font-mono text-sm opacity-65">
          {t(`Lap ${laps.length + 1}`, `ল্যাপ ${t.num(laps.length + 1)}`)} · {t.num(swFormat(currentLap))}
        </p>
      )}

      <div className="mt-8 flex items-center gap-3">
        <RoundBtn onClick={reset} disabled={running || elapsed === 0} label={t("Reset", "রিসেট")}><RotateCcw size={17} /></RoundBtn>
        <MainBtn onClick={() => setRunning((r) => !r)} color="var(--tx-teal)">
          {running ? <><Pause size={18} /> {t("Stop", "থামান")}</> : <><Play size={18} /> {elapsed ? t("Resume", "চালু করুন") : t("Start", "শুরু করুন")}</>}
        </MainBtn>
        <RoundBtn onClick={lap} disabled={!running} label={t("Lap", "ল্যাপ")}><Flag size={17} /></RoundBtn>
      </div>

      {laps.length > 0 && (
        <ol className={`mt-8 w-full max-w-md divide-y divide-current/10 overflow-auto rounded-2xl border border-current/10 text-sm ${fs.full ? "max-h-[30vh]" : "max-h-64"}`}>
          {[...splits].reverse().map((s, ri) => {
            const i = splits.length - 1 - ri;
            const tag = s === best ? "best" : s === worst ? "worst" : null;
            return (
              <li key={i} className="flex items-center justify-between gap-3 px-4 py-2 font-mono tabular-nums">
                <span className="opacity-65">{t(`Lap ${i + 1}`, `ল্যাপ ${t.num(i + 1)}`)}</span>
                <span style={tag ? { color: tag === "best" ? "var(--tx-teal)" : "var(--tx-coral)" } : undefined}>
                  {t.num(swFormat(s))}
                  {tag && <span className="ml-1.5 text-[10px] uppercase">{tag === "best" ? t("fastest", "দ্রুততম") : t("slowest", "ধীরতম")}</span>}
                </span>
                <span className="opacity-60">{t.num(swFormat(laps[i]))}</span>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-6 hidden text-xs opacity-60 sm:block">{t("Keys: Space start/stop · L lap · R reset", "কী: Space শুরু/থামা · L ল্যাপ · R রিসেট")}</p>
    </Stage>
  );
}

// ======================= Timer =======================
const PRESETS = [1, 3, 5, 10, 15, 30, 60]; // minutes

function TimerPanel({ fs, sound, onDone }) {
  const t = useT();
  const [set, setSet] = useLocalStorage("timer-set", { h: 0, m: 5, s: 0 });
  const total = set.h * 3600 + set.m * 60 + set.s;
  const [left, setLeft] = useState(total);
  const [length, setLength] = useState(total); // the length this run started from (for the ring)
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false); // reached zero — red screen until dismissed
  const endAt = useRef(null);

  // Saved setting loads after mount: show it while idle.
  useEffect(() => {
    if (!running && !done) { setLeft(total); setLength(total); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  useEffect(() => {
    if (!running) return;
    endAt.current = Date.now() + left * 1000;
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) {
        clearInterval(id);
        setRunning(false);
        setDone(true);
        onDone?.();
      }
    }, 200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  // At zero: ring the alarm (and vibrate) every couple of seconds until dismissed.
  useEffect(() => {
    if (!done) return;
    const ring = () => {
      if (sound) chime([880, 1046, 880, 1046]);
      navigator.vibrate?.([300, 150, 300]);
    };
    ring();
    const id = setInterval(ring, 2200);
    return () => clearInterval(id);
  }, [done, sound]);

  useEffect(() => {
    if (!running && !done) return;
    const base = document.title;
    document.title = done ? t("⏰ Time's up!", "⏰ সময় শেষ!") : `${t.num(hms(left))} · ${t("Timer", "টাইমার")}`;
    return () => { document.title = base; };
  }, [left, running, done, t]);

  const start = () => {
    if (left === 0) return;
    if (!running && left === total) setLength(total);
    setRunning(true);
  };
  const reset = () => { setRunning(false); setDone(false); setLeft(total); setLength(total); };
  const addMinute = () => {
    if (running) endAt.current += 60000;
    setLeft((l) => l + 60);
    setLength((l) => l + 60);
  };
  const choose = (patch) => {
    const next = { ...set, ...patch };
    setSet(next);
    if (!running) { setDone(false); setLeft(next.h * 3600 + next.m * 60 + next.s); }
  };

  const editing = !running && !done && left === total;
  const field = (key, max, label) => (
    <label className="flex flex-col items-center gap-1">
      <input
        type="number"
        inputMode="numeric"
        min="0"
        max={max}
        value={set[key]}
        onChange={(e) => choose({ [key]: Math.min(max, Math.max(0, Math.floor(Number(e.target.value) || 0))) })}
        aria-label={label}
        className="w-20 rounded-xl border border-current/15 bg-transparent py-2 text-center font-display text-3xl font-bold tabular-nums outline-none focus:border-[var(--color-amber)] sm:w-24 sm:text-4xl"
      />
      <span className="text-[11px] uppercase opacity-60">{label}</span>
    </label>
  );

  return (
    <Stage full={fs.full} onEnter={fs.enter} onExit={fs.exit} alert={done}>
      {done ? (
        <div className="flex flex-col items-center text-center" role="alert">
          <p className={`font-display font-bold tabular-nums ${fs.full ? "text-[min(16vw,22vh)] leading-none" : "text-7xl"}`}>{t.num("00:00")}</p>
          <p className="mt-3 animate-pulse font-display text-2xl font-semibold">{t("Time's up!", "সময় শেষ!")}</p>
          <div className="mt-8 flex items-center gap-3">
            <MainBtn onClick={reset} light><BellOff size={18} /> {t("Stop alarm", "অ্যালার্ম বন্ধ")}</MainBtn>
            <RoundBtn onClick={() => { setDone(false); addMinute(); setRunning(true); }} label={t("One more minute", "আরও এক মিনিট")} light><Plus size={17} /></RoundBtn>
          </div>
        </div>
      ) : (
        <>
          {editing ? (
            <div className="flex items-start gap-2 sm:gap-3">
              {field("h", 23, t("hours", "ঘণ্টা"))}
              <span className="pt-2 font-display text-3xl font-bold opacity-40">:</span>
              {field("m", 59, t("minutes", "মিনিট"))}
              <span className="pt-2 font-display text-3xl font-bold opacity-40">:</span>
              {field("s", 59, t("seconds", "সেকেন্ড"))}
            </div>
          ) : (
            <Ring progress={length ? left / length : 0} color="var(--tx-amber)" full={fs.full}>
              <p className={`font-display font-bold tabular-nums ${fs.full ? "text-[min(15vw,13vh)] leading-none" : "text-5xl sm:text-6xl"}`}>{t.num(hms(left))}</p>
              <p className="text-xs uppercase tracking-wide opacity-60">{running ? t("remaining", "বাকি") : t("paused", "থেমে আছে")}</p>
            </Ring>
          )}

          {editing && (
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  onClick={() => choose({ h: Math.floor(p / 60), m: p % 60, s: 0 })}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    total === p * 60 ? "border-transparent bg-[var(--color-amber)] text-[var(--color-ink)]" : "border-current/15 hover:bg-current/10"
                  }`}
                >
                  {p >= 60 ? t(`${p / 60} hr`, `${t.num(p / 60)} ঘণ্টা`) : t(`${p} min`, `${t.num(p)} মিনিট`)}
                </button>
              ))}
            </div>
          )}

          <div className="mt-8 flex items-center gap-3">
            <RoundBtn onClick={reset} disabled={editing} label={t("Reset", "রিসেট")}><RotateCcw size={17} /></RoundBtn>
            <MainBtn onClick={() => (running ? setRunning(false) : start())} color="var(--tx-amber)">
              {running ? <><Pause size={18} /> {t("Pause", "থামান")}</> : <><Play size={18} /> {editing ? t("Start", "শুরু করুন") : t("Resume", "চালু করুন")}</>}
            </MainBtn>
            <RoundBtn onClick={addMinute} disabled={editing} label={t("Add one minute", "এক মিনিট যোগ করুন")}><Plus size={17} /></RoundBtn>
          </div>
          {total === 0 && editing && <p className="mt-4 text-xs opacity-65">{t("Set a time above to start.", "শুরু করতে ওপরে সময় দিন।")}</p>}
        </>
      )}
    </Stage>
  );
}

// ======================= page =======================
export default function FocusClock() {
  const t = useT();
  const [tab, setTab] = useState("pomodoro");
  const [sound, setSound] = useLocalStorage("pomodoro-sound", true);
  const fs = useFullscreen();

  // ?tab=stopwatch / ?tab=timer opens that clock. Read after mount so the
  // pre-rendered page (always Pomodoro) hydrates cleanly.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("tab");
    if (TABS.some((x) => x.id === q)) setTab(q);
  }, []);
  const choose = (id) => {
    setTab(id);
    const url = new URL(window.location.href);
    if (id === "pomodoro") url.searchParams.delete("tab"); else url.searchParams.set("tab", id);
    window.history.replaceState(window.history.state, "", url);
  };

  return (
    <ToolPage
      name={t("Focus Clock", "ফোকাস ঘড়ি")}
      title={t("Focus Clock", "ফোকাস ঘড়ি")}
      subtitle={t(
        "Three clocks in one: a Pomodoro timer for focused work, a stopwatch with laps, and a countdown timer that turns the screen red at zero. Go full screen, and mix in rain, waves or birdsong while you work.",
        "এক জায়গায় তিনটি ঘড়ি: মনোযোগী কাজের জন্য Pomodoro টাইমার, ল্যাপ সহ স্টপওয়াচ, আর শূন্যে পৌঁছালে স্ক্রিন লাল হয়ে যাওয়া কাউন্টডাউন টাইমার। ফুল স্ক্রিনে দেখুন, আর কাজের সময় সাথে মিশিয়ে নিন বৃষ্টি, ঢেউ বা পাখির ডাক।"
      )}
      seoTitle={t("Focus Clock — Pomodoro Timer, Stopwatch & Countdown Timer", "ফোকাস ঘড়ি — Pomodoro টাইমার, স্টপওয়াচ ও কাউন্টডাউন টাইমার")}
      seoDescription={t(
        "Free online Pomodoro timer, stopwatch with laps and countdown timer with alarm — full-screen mode, red alert at zero, and real nature sounds for focus.",
        "ফ্রি অনলাইন Pomodoro টাইমার, ল্যাপ সহ স্টপওয়াচ আর অ্যালার্ম সহ কাউন্টডাউন টাইমার — ফুল স্ক্রিন মোড, শূন্যে লাল সতর্কতা, আর মনোযোগের জন্য প্রকৃতির আসল শব্দ।"
      )}
      width="max-w-4xl"
    >
      <div role="tablist" aria-label={t("Clock type", "ঘড়ির ধরন")} className="mx-auto mb-5 grid max-w-md grid-cols-3 gap-1 rounded-full border border-current/15 p-1">
        {TABS.map((x) => (
          <button
            key={x.id}
            role="tab"
            aria-selected={tab === x.id}
            onClick={() => choose(x.id)}
            className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-sm font-medium transition-colors ${
              tab === x.id ? "bg-[var(--color-amber)] text-[var(--color-ink)]" : "opacity-75 hover:bg-current/10"
            }`}
          >
            <x.icon size={14} /> {t.tr(x, "label")}
          </button>
        ))}
      </div>

      {/* Panels stay mounted, so a running stopwatch keeps going while you check the timer. */}
      <div hidden={tab !== "pomodoro"}><PomodoroPanel fs={tab === "pomodoro" ? fs : { full: false, enter: fs.enter, exit: fs.exit }} sound={sound} setSound={setSound} /></div>
      <div hidden={tab !== "stopwatch"}><StopwatchPanel fs={tab === "stopwatch" ? fs : { full: false, enter: fs.enter, exit: fs.exit }} active={tab === "stopwatch"} /></div>
      <div hidden={tab !== "timer"}>
        <TimerPanel fs={tab === "timer" ? fs : { full: false, enter: fs.enter, exit: fs.exit }} sound={sound} onDone={() => setTab("timer")} />
        <button onClick={() => setSound(!sound)} className="mx-auto mt-3 flex items-center gap-1.5 rounded-full border border-current/15 px-4 py-2 text-xs hover:bg-current/10">
          {sound ? <><Volume2 size={13} /> {t("Alarm sound on", "অ্যালার্মের শব্দ চালু")}</> : <><VolumeX size={13} /> {t("Alarm sound off", "অ্যালার্মের শব্দ বন্ধ")}</>}
        </button>
      </div>

      <div className="mt-5">
        <FocusSounds />
      </div>
    </ToolPage>
  );
}
