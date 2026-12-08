import { Music2, Music3, Music4 } from "lucide-react";

/** A row of bars that bounce like a sound meter. Decorative only. */
export function Equalizer({ bars = 56, colors = ["#ffc93c", "#2dd4bf"], className = "" }: { bars?: number; colors?: string[]; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none flex items-end gap-[3px] ${className}`}>
      {Array.from({ length: bars }).map((_, i) => {
        const h = 28 + Math.abs(Math.sin(i * 0.7) * 52) + ((i * 13) % 20); // deterministic "random" height, safe for SSR
        return (
          <span
            key={i}
            className="eq-bar flex-1 rounded-t-full"
            style={{ height: `${h}%`, background: colors[i % colors.length], animationDelay: `${(i % 14) * 0.08}s`, animationDuration: `${0.8 + (i % 7) * 0.12}s`, opacity: 0.85 }}
          />
        );
      })}
    </div>
  );
}

/** Notes drifting upwards. Decorative only. */
export function FloatingNotes({ count = 9, className = "text-white/70" }: { count?: number; className?: string }) {
  const Icons = [Music2, Music3, Music4];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }).map((_, i) => {
        const Icon = Icons[i % 3];
        return (
          <Icon
            key={i}
            className={`note-float absolute bottom-0 h-7 w-7 ${className}`}
            style={{ left: `${(i * 97) % 100}%`, animationDelay: `${i * 1.1}s`, animationDuration: `${8 + (i % 4)}s`, ["--drift" as string]: `${(i % 2 ? 1 : -1) * (20 + (i % 5) * 12)}px` }}
          />
        );
      })}
    </div>
  );
}

/** Night sky for the podcast: stars, a warm glow and layered mountains. */
export function NightSky() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_20%,rgba(45,212,191,0.35),transparent_55%),radial-gradient(ellipse_at_15%_80%,rgba(255,201,60,0.22),transparent_50%),linear-gradient(180deg,#0b2a5b_0%,#081a33_70%)]" />
      {Array.from({ length: 36 }).map((_, i) => (
        <span key={i} className="twinkle absolute h-1 w-1 rounded-full bg-white" style={{ left: `${(i * 53) % 100}%`, top: `${(i * 31) % 62}%`, animationDelay: `${(i % 9) * 0.4}s` }} />
      ))}
      <svg viewBox="0 0 1440 260" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-40 w-full sm:h-56">
        <path d="M0 200 L140 120 L260 180 L420 70 L560 170 L700 100 L860 190 L1020 90 L1180 170 L1320 110 L1440 180 V260 H0Z" fill="#0a2447" opacity="0.9" />
        <path d="M0 230 L120 170 L280 220 L460 140 L640 220 L820 160 L1000 225 L1180 150 L1320 215 L1440 170 V260 H0Z" fill="#071a35" />
      </svg>
    </div>
  );
}
