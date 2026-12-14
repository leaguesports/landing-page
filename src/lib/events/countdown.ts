/** How long a fixture counts as "on now" after it starts. */
export const LIVE_WINDOW_MS = 3 * 60 * 60 * 1000;

export type Countdown =
  | { state: "upcoming"; days: number; hours: number; minutes: number }
  | { state: "live" }
  | { state: "over" };

/** Countdown to kickoff, or null when the start time is unknown. */
export function countdownTo(
  startsAt: string | null | undefined,
  now: number,
): Countdown | null {
  if (!startsAt) return null;
  const start = Date.parse(startsAt);
  if (Number.isNaN(start)) return null;
  const diff = start - now;
  if (diff <= 0)
    return now - start < LIVE_WINDOW_MS ? { state: "live" } : { state: "over" };
  const totalMinutes = Math.ceil(diff / 60_000);
  return {
    state: "upcoming",
    days: Math.floor(totalMinutes / 1440),
    hours: Math.floor((totalMinutes % 1440) / 60),
    minutes: totalMinutes % 60,
  };
}
