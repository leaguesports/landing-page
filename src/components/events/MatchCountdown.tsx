"use client";

import { countdownTo, type Countdown } from "@/lib/events/countdown";
import { useEffect, useState } from "react";

function label(countdown: Countdown): string {
  if (countdown.state === "live") return "On now";
  if (countdown.state === "over") return "Finished";
  const { days, hours, minutes } = countdown;
  if (days > 0) return `Starts in ${days}d ${hours}h`;
  if (hours > 0) return `Starts in ${hours}h ${minutes}m`;
  return `Starts in ${minutes}m`;
}

/** Live countdown chip. Renders nothing on the server so the clock never mismatches. */
export function MatchCountdown({ startsAt }: { startsAt: string | null }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 30_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);

  const countdown = now === null ? null : countdownTo(startsAt, now);
  if (!countdown) return <span className="h-8" aria-hidden />;
  const live = countdown.state === "live";
  return (
    <span
      className={`inline-flex h-8 items-center gap-2 rounded-full px-3 text-sm font-semibold ${
        live
          ? "bg-[var(--color-brand)] text-[#0b0f0c]"
          : "bg-white/10 text-white"
      }`}
    >
      <span
        aria-hidden
        className={`size-2 rounded-full ${live ? "animate-pulse bg-[#0b0f0c]" : "bg-[var(--color-brand)]"}`}
      />
      {label(countdown)}
    </span>
  );
}
