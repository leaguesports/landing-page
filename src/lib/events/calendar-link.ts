/** Default length of a calendar entry when the fixture has no end time. */
export const DEFAULT_FIXTURE_MINUTES = 120;

function calendarStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/**
 * Google Calendar "add event" link for a fixture. Returns null when the
 * kickoff time is missing or invalid, so the button can be hidden.
 */
export function googleCalendarHref(input: {
  title: string;
  startsAt: string | null | undefined;
  endsAt?: string | null;
  pageUrl: string;
  details?: string | null;
}): string | null {
  if (!input.startsAt) return null;
  const start = new Date(input.startsAt);
  if (Number.isNaN(start.getTime())) return null;
  const parsedEnd = input.endsAt ? new Date(input.endsAt) : null;
  const end =
    parsedEnd && !Number.isNaN(parsedEnd.getTime()) && parsedEnd > start
      ? parsedEnd
      : new Date(start.getTime() + DEFAULT_FIXTURE_MINUTES * 60_000);
  const details = [input.details?.trim(), `Where to watch: ${input.pageUrl}`]
    .filter(Boolean)
    .join("\n\n");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: input.title,
    dates: `${calendarStamp(start)}/${calendarStamp(end)}`,
    details,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
