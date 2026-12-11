import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useT } from "../../i18n";

const DIR_BN = { Up: "উপরে", Down: "নিচে", Left: "বামে", Right: "ডানে" };

// On-screen controls for touch devices. They fire the same keyboard events
// the games already listen for, so no game needs touch-specific code.
const send = (type, key) => window.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true }));

function Pad({ dir, icon: Icon, className = "" }) {
  const t = useT();
  const key = `Arrow${dir}`;
  const release = () => send("keyup", key);
  return (
    <button
      type="button"
      aria-label={t(dir, DIR_BN[dir])}
      onPointerDown={(e) => { e.preventDefault(); send("keydown", key); }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
      className={`flex h-16 w-16 touch-none select-none items-center justify-center rounded-2xl border border-current/15 bg-current/5 active:scale-95 active:bg-[var(--color-amber)] active:text-[var(--color-ink)] ${className}`}
    >
      <Icon size={26} />
    </button>
  );
}

export default function TouchControls({ type }) {
  if (type === "leftright") {
    return (
      <div className="flex justify-center gap-6">
        <Pad dir="Left" icon={ChevronLeft} className="w-24" />
        <Pad dir="Right" icon={ChevronRight} className="w-24" />
      </div>
    );
  }
  return (
    <div className="mx-auto grid w-fit grid-cols-3 gap-2">
      <span />
      <Pad dir="Up" icon={ChevronUp} />
      <span />
      <Pad dir="Left" icon={ChevronLeft} />
      <Pad dir="Down" icon={ChevronDown} />
      <Pad dir="Right" icon={ChevronRight} />
    </div>
  );
}
