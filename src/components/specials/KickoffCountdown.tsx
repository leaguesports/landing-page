"use client";

import { useEffect, useState } from "react";

function formatCountdown(startsAt: string, now: Date): string | null {
  const target = Date.parse(startsAt);
  if (!Number.isFinite(target)) return null;
  const diff = target - now.getTime();
  if (diff <= 0) return "On now";
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  return `${hours}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;
}

/**
 * Static SAST time on the server and the first client render.
 * The live countdown starts after mount so hydration cannot mismatch.
 */
export function KickoffCountdown({
  startsAt,
  timeLabel,
  tone = "dark",
}: {
  startsAt: string;
  timeLabel: string;
  tone?: "dark" | "light";
}) {
  const [countdown, setCountdown] = useState<string | null>(null);

  useEffect(() => {
    function tick() {
      setCountdown(formatCountdown(startsAt, new Date()));
    }
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [startsAt]);

  const light = tone === "light";
  return (
    <p className={light ? "text-sm text-zinc-600" : "text-sm text-zinc-300"}>
      <span className={light ? "font-medium text-zinc-950" : "font-medium text-white"}>
        {timeLabel}
      </span>
      {countdown ? (
        <span className={light ? "text-emerald-800" : "text-emerald-300"}> · {countdown}</span>
      ) : null}
    </p>
  );
}
