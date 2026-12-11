import { useEffect, useRef, useState } from "react";
import { Play, Pause, Volume2, Headphones } from "lucide-react";
import GlassCard from "./GlassCard";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { SOUND_GROUPS } from "../../utils/soundList";
import { useT } from "../../i18n";

// The sound engine is imported only when a sound is first switched on,
// so the Pomodoro page itself stays tiny.
const engine = () => import("../../utils/ambientSounds");

export default function FocusSounds() {
  const t = useT();
  const [mix, setMix] = useLocalStorage("focus-sounds-mix", {}); // id -> volume (0–1)
  const [masterVol, setMasterVol] = useLocalStorage("focus-sounds-master", 0.8);
  const [playing, setPlaying] = useState(false);
  const players = useRef({});

  const selected = Object.keys(mix);

  const start = async (id, vol) => {
    if (players.current[id]) return;
    const { playSound, setMasterVolume } = await engine();
    setMasterVolume(masterVol);
    players.current[id] = playSound(id, vol);
  };
  const stop = (id) => {
    players.current[id]?.stop();
    delete players.current[id];
  };
  const stopEverything = () => Object.keys(players.current).forEach(stop);

  // Stop all sound when leaving the page.
  useEffect(() => stopEverything, []);

  const toggleSound = (id) => {
    if (mix[id] !== undefined) {
      const next = { ...mix };
      delete next[id];
      setMix(next);
      stop(id);
      if (!Object.keys(next).length) setPlaying(false);
    } else {
      setMix({ ...mix, [id]: 0.6 });
      setPlaying(true);
      // Selecting a sound starts the mix (and everything already chosen).
      [...selected, id].forEach((s) => start(s, s === id ? 0.6 : mix[s]));
    }
  };

  const togglePlay = () => {
    if (playing) {
      stopEverything();
      setPlaying(false);
    } else if (selected.length) {
      selected.forEach((id) => start(id, mix[id]));
      setPlaying(true);
    }
  };

  const setVolume = (id, v) => {
    setMix({ ...mix, [id]: v });
    players.current[id]?.setVolume(v);
  };

  const changeMaster = async (v) => {
    setMasterVol(v);
    if (playing) (await engine()).setMasterVolume(v);
  };

  const labelOf = (id) => SOUND_GROUPS.flatMap((g) => g.sounds).find((s) => s.id === id);

  return (
    <GlassCard className="min-w-0 border-current/10 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-display font-semibold">
            <Headphones size={16} style={{ color: "var(--tx-teal)" }} /> {t("Focus sounds", "ফোকাস সাউন্ড")}
          </p>
          <p className="text-xs opacity-55">{t("Tap to mix — generated live in your browser, nothing to download.", "ট্যাপ করে মিক্স বানান — আপনার ব্রাউজারেই লাইভ তৈরি হয়, কিছু ডাউনলোড করতে হয় না।")}</p>
        </div>
        <button
          onClick={togglePlay}
          disabled={!selected.length}
          className="flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[var(--color-ink)] disabled:opacity-40"
          style={{ background: "var(--color-teal)" }}
        >
          {playing ? <><Pause size={13} /> {t("Stop", "থামান")}</> : <><Play size={13} /> {t("Play mix", "মিক্স চালান")}</>}
        </button>
      </div>

      {SOUND_GROUPS.map((group) => (
        <div key={group.title} className="mt-4">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] opacity-50">{t.tr(group, "title")}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {group.sounds.map((s) => {
              const on = mix[s.id] !== undefined;
              return (
                <button
                  key={s.id}
                  onClick={() => toggleSound(s.id)}
                  aria-pressed={on}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                    on ? "border-transparent text-[var(--color-ink)]" : "border-current/15 hover:bg-current/10"
                  }`}
                  style={on ? { background: playing ? "var(--color-teal)" : "color-mix(in srgb, var(--color-teal) 45%, transparent)" } : undefined}
                >
                  <span className="text-base leading-none">{s.emoji}</span>
                  <span className="truncate">{t.tr(s, "label")}</span>
                  {on && playing && <span className="ml-auto h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-[var(--color-ink)]" />}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {selected.length > 0 && (
        <div className="mt-5 space-y-2.5 border-t border-dashed border-current/15 pt-4">
          <label className="flex items-center gap-3 text-xs font-semibold">
            <Volume2 size={14} className="shrink-0" />
            <span className="w-24 shrink-0">{t("Master", "মূল ভলিউম")}</span>
            <input type="range" min="0" max="1" step="0.01" value={masterVol} onChange={(e) => changeMaster(Number(e.target.value))} className="w-full accent-[var(--color-teal)]" />
          </label>
          {selected.map((id) => (
            <label key={id} className="flex items-center gap-3 text-xs">
              <span className="w-[14px] shrink-0 text-center">{labelOf(id)?.emoji}</span>
              <span className="w-24 shrink-0 truncate opacity-75">{t.tr(labelOf(id), "label")}</span>
              <input type="range" min="0" max="1" step="0.01" value={mix[id]} onChange={(e) => setVolume(id, Number(e.target.value))} className="w-full accent-[var(--color-teal)]" />
            </label>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
