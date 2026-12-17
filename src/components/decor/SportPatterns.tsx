/** Light decorative patterns for the sporty theme: tilted icons, scattered shapes, dot grids. */
import {
  Award,
  Bike,
  CircleDot,
  Dribbble,
  Dumbbell,
  Flag,
  Goal,
  Medal,
  Target,
  Ticket,
  Timer,
  Trophy,
  Tv,
  Volleyball,
} from "lucide-react";

const ICONS = [
  Volleyball,
  Trophy,
  Goal,
  Dribbble,
  Flag,
  Medal,
  Timer,
  Target,
  Dumbbell,
  Tv,
  Award,
  Bike,
  CircleDot,
  Ticket,
];

/** Tilted grid of sport icons. Decorative, very low contrast. */
export function IconPattern({
  color,
  opacity = 0.08,
  size = 28,
  gap = 64,
  className = "",
}: {
  color: string;
  opacity?: number;
  size?: number;
  gap?: number;
  className?: string;
}) {
  // Dense enough for the sporty wash; keep the grid modest so Watch/Play
  // RSC payloads stay lean on soft navigation.
  const cols = 10;
  const rows = 6;
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div
        className="absolute top-1/2 left-1/2 grid -translate-x-1/2 -translate-y-1/2 -rotate-12"
        style={{
          gridTemplateColumns: `repeat(${cols}, ${gap}px)`,
          gridAutoRows: `${gap}px`,
          color,
          opacity,
        }}
      >
        {Array.from({ length: cols * rows }).map((_, i) => {
          const Icon = ICONS[(i * 7 + Math.floor(i / cols) * 3) % ICONS.length];
          const shift = Math.floor(i / cols) % 2 ? gap / 2 : 0;
          return (
            <span
              key={i}
              className="grid place-items-center"
              style={{ transform: `translateX(${shift}px)` }}
            >
              <Icon size={size} strokeWidth={1.75} />
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** Scattered shapes, placed by a fixed seed so they never jump between renders. */
export function Confetti({
  colors,
  count = 14,
  seed = 1,
  className = "",
}: {
  colors: string[];
  count?: number;
  seed?: number;
  className?: string;
}) {
  let x = seed * 9301 + 49297;
  const rnd = () => {
    x = (x * 9301 + 49297) % 233280;
    return x / 233280;
  };
  const shapes = Array.from({ length: count }).map((_, i) => ({
    left: rnd() * 100,
    top: rnd() * 100,
    rot: rnd() * 180 - 90,
    kind: Math.floor(rnd() * 4),
    size: 8 + rnd() * 14,
    color: colors[i % colors.length],
  }));
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 ${className}`}
    >
      {shapes.map((s, i) => (
        <span
          key={i}
          className="absolute"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            transform: `rotate(${s.rot}deg)`,
          }}
        >
          {s.kind === 0 ? (
            <span
              className="block rounded-full"
              style={{
                width: s.size * 2.2,
                height: s.size / 2.6,
                background: s.color,
              }}
            />
          ) : null}
          {s.kind === 1 ? (
            <span
              className="block rounded-full border-[3px]"
              style={{ width: s.size, height: s.size, borderColor: s.color }}
            />
          ) : null}
          {s.kind === 2 ? (
            <span
              className="relative block"
              style={{ width: s.size, height: s.size }}
            >
              <span
                className="absolute top-1/2 left-0 h-[3px] w-full -translate-y-1/2 rounded"
                style={{ background: s.color }}
              />
              <span
                className="absolute top-0 left-1/2 h-full w-[3px] -translate-x-1/2 rounded"
                style={{ background: s.color }}
              />
            </span>
          ) : null}
          {s.kind === 3 ? (
            <span
              className="block"
              style={{
                width: 0,
                height: 0,
                borderLeft: `${s.size / 2}px solid transparent`,
                borderRight: `${s.size / 2}px solid transparent`,
                borderBottom: `${s.size * 0.85}px solid ${s.color}`,
              }}
            />
          ) : null}
        </span>
      ))}
    </div>
  );
}

/** Dot grid patch. */
export function Dots({
  color,
  className = "",
}: {
  color: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute ${className}`}
      style={{
        backgroundImage: `radial-gradient(${color} 2px, transparent 2.5px)`,
        backgroundSize: "16px 16px",
      }}
    />
  );
}
