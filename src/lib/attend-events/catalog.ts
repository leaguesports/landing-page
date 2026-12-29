import { CATALOG_EVENTS } from "../../data/attend-events/catalog.ts";
import { fixtureCalendarDay } from "../sports/events-feed.ts";
import type { EventsCityCode } from "../sports/events-city.ts";
import type { CatalogEvent, CatalogLane, CatalogSport } from "./types.ts";

export { CATALOG_EVENTS };
export type { CatalogEvent, CatalogLane, CatalogSport };

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function catalogEventHref(slug: string): string {
  return `/events/${slug}`;
}

export function findCatalogEvent(
  slug: string,
  events: readonly CatalogEvent[] = CATALOG_EVENTS,
): CatalogEvent | null {
  const needle = slug.trim().toLowerCase();
  if (!needle || !SLUG.test(needle)) return null;
  return events.find((event) => event.slug === needle) ?? null;
}

/** Still listed while the SA end day has not passed. */
export function isCatalogEventCurrent(
  event: Pick<CatalogEvent, "endsOn">,
  now: Date = new Date(),
): boolean {
  const today = fixtureCalendarDay(now.toISOString());
  if (!today) return false;
  return event.endsOn >= today;
}

export function listCatalogEvents(
  options: {
    lane?: CatalogLane | null;
    sport?: string | null;
    city?: EventsCityCode | null;
    now?: Date;
    includePast?: boolean;
    events?: readonly CatalogEvent[];
  } = {},
): CatalogEvent[] {
  const now = options.now ?? new Date();
  const source = options.events ?? CATALOG_EVENTS;
  const sport = options.sport?.trim() || null;
  const city = options.city ?? null;

  return source
    .filter((event) => {
      if (!options.includePast && !isCatalogEventCurrent(event, now)) return false;
      if (options.lane && event.lane !== options.lane) return false;
      if (sport && event.sportSlug !== sport) return false;
      if (city && !event.cityCodes.includes(city)) return false;
      return true;
    })
    .slice()
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt) || a.slug.localeCompare(b.slug));
}

export function catalogSportsForLane(
  lane: CatalogLane,
  options: {
    city?: EventsCityCode | null;
    now?: Date;
    events?: readonly CatalogEvent[];
  } = {},
): CatalogSport[] {
  const seen = new Map<string, string>();
  for (const event of listCatalogEvents({
    lane,
    city: options.city,
    now: options.now,
    events: options.events,
  })) {
    if (!seen.has(event.sportSlug)) seen.set(event.sportSlug, event.sportName);
  }
  return [...seen.entries()].map(([slug, name]) => ({ slug, name }));
}

export function catalogSportName(
  slug: string | null | undefined,
  events: readonly CatalogEvent[] = CATALOG_EVENTS,
): string | null {
  if (!slug) return null;
  return events.find((event) => event.sportSlug === slug)?.sportName ?? null;
}

/** Compact date for the ticket stub: "8–10" over "JAN". */
export function catalogDateStub(
  event: Pick<CatalogEvent, "startsOn" | "endsOn">,
): { lead: string; sub: string } {
  const startDay = String(Number(event.startsOn.slice(8, 10)));
  const endDay = String(Number(event.endsOn.slice(8, 10)));
  const startMonth = monthShort(event.startsOn);
  const endMonth = monthShort(event.endsOn);
  if (event.startsOn === event.endsOn) {
    return { lead: startDay, sub: startMonth };
  }
  if (event.startsOn.slice(0, 7) === event.endsOn.slice(0, 7)) {
    return { lead: `${startDay}–${endDay}`, sub: startMonth };
  }
  return { lead: `${startDay}–${endDay}`, sub: `${startMonth}–${endMonth}` };
}

function monthShort(day: string): string {
  const parsed = new Date(`${day}T12:00:00+02:00`);
  if (Number.isNaN(parsed.getTime())) return day;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Johannesburg",
    month: "short",
  })
    .format(parsed)
    .toUpperCase();
}

export function formatCatalogDates(
  event: Pick<CatalogEvent, "startsOn" | "endsOn">,
): string {
  const start = formatDay(event.startsOn);
  if (event.startsOn === event.endsOn) return start;
  const end = formatDay(event.endsOn);
  const startMonth = event.startsOn.slice(0, 7);
  const endMonth = event.endsOn.slice(0, 7);
  if (startMonth === endMonth) {
    const startDay = Number(event.startsOn.slice(8, 10));
    return `${startDay}–${end}`;
  }
  return `${start} – ${end}`;
}

function formatDay(day: string): string {
  const parsed = new Date(`${day}T12:00:00+02:00`);
  if (Number.isNaN(parsed.getTime())) return day;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Johannesburg",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function catalogLaneLabel(lane: CatalogLane): string {
  return lane === "enter" ? "Enter" : "Attend";
}

export function catalogJsonLd(
  event: CatalogEvent,
  siteUrl: string,
): Record<string, unknown> {
  const origin = siteUrl.replace(/\/$/, "");
  const url = `${origin}${catalogEventHref(event.slug)}`;
  return {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: event.title,
    description: event.seoDescription,
    url,
    startDate: event.startsAt,
    endDate: event.endsAt,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    sport: event.sportName,
    location: {
      "@type": "Place",
      name: event.venueName,
      address: {
        "@type": "PostalAddress",
        addressLocality: event.cityLabel,
        addressCountry: "ZA",
      },
    },
    organizer: {
      "@type": "Organization",
      name: event.officialLabel,
      url: event.officialUrl,
    },
  };
}
