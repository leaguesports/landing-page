import { fixtureMatchesEventsSport } from "../events/scope.ts";
import {
  normalizeFixtureKey,
  type UpcomingFixture,
} from "../sports/events-feed.ts";
import type { VenueSpecial } from "../../sanity/schemaTypes/special.ts";
import {
  isInNextDays,
  specialMatchesFixtureVenue,
  WEEKEND_WINDOW_MS,
} from "./match.ts";
import { formatFixtureStartLabel } from "../events/meta.ts";

export type AreaScreening = {
  venueSlug: string;
  title: string;
  startsAt: string | null;
};

export type WeekendSpecialPreview = {
  id: string;
  title: string;
  offer: string;
  venueName: string;
  imageUrl: string | null;
  imageAlt: string | null;
};

export type WeekendStripCard = {
  id: string;
  title: string;
  slug: string;
  startsAt: string;
  timeLabel: string;
  href: string;
  specials: WeekendSpecialPreview[];
};

function screenedInArea(
  fixture: UpcomingFixture,
  areaVenueSlugs: ReadonlySet<string>,
  areaScreenings: readonly AreaScreening[],
): boolean {
  if (fixture.venues.some((venue) => areaVenueSlugs.has(venue.slug))) return true;
  const key = normalizeFixtureKey(fixture.title, fixture.startsAt);
  return areaScreenings.some(
    (screening) =>
      areaVenueSlugs.has(screening.venueSlug) &&
      normalizeFixtureKey(screening.title, screening.startsAt) === key,
  );
}

/**
 * Next 7 days of events screened in this area.
 * Empty when nothing kicks off in the window — the strip stays off the page.
 */
export function buildWeekendStrip(input: {
  fixtures: readonly UpcomingFixture[];
  areaVenueSlugs: ReadonlySet<string>;
  areaScreenings?: readonly AreaScreening[];
  specials?: readonly VenueSpecial[];
  now: Date;
  sportSlug?: string | null;
  windowMs?: number;
}): WeekendStripCard[] {
  const windowMs = input.windowMs ?? WEEKEND_WINDOW_MS;
  const screenings = input.areaScreenings ?? [];
  const specials = input.specials ?? [];
  const sport = input.sportSlug?.trim() || null;

  const cards: WeekendStripCard[] = [];
  for (const fixture of input.fixtures) {
    if (!fixture.slug || !fixture.startsAt) continue;
    if (!isInNextDays(fixture.startsAt, input.now, windowMs)) continue;
    if (sport && !fixtureMatchesEventsSport(fixture, sport)) continue;
    if (!screenedInArea(fixture, input.areaVenueSlugs, screenings)) continue;
    const timeLabel = formatFixtureStartLabel(fixture.startsAt);
    if (!timeLabel) continue;

    const venueSlugs = new Set<string>();
    for (const venue of fixture.venues) {
      if (input.areaVenueSlugs.has(venue.slug)) venueSlugs.add(venue.slug);
    }
    for (const screening of screenings) {
      if (!input.areaVenueSlugs.has(screening.venueSlug)) continue;
      if (
        normalizeFixtureKey(screening.title, screening.startsAt) ===
        normalizeFixtureKey(fixture.title, fixture.startsAt)
      ) {
        venueSlugs.add(screening.venueSlug);
      }
    }

    const matched: WeekendSpecialPreview[] = [];
    const seen = new Set<string>();
    for (const special of specials) {
      if (seen.has(special.id)) continue;
      const venueSlug = [...venueSlugs].find((slug) =>
        specialMatchesFixtureVenue(special, fixture, slug, input.now),
      );
      if (!venueSlug) continue;
      if (!special.title.trim() && !special.offer.trim()) continue;
      seen.add(special.id);
      matched.push({
        id: special.id,
        title: special.title,
        offer: special.offer,
        venueName: special.venueName,
        imageUrl: special.imageUrl,
        imageAlt: special.imageAlt,
      });
    }

    cards.push({
      id: fixture.slug,
      title: fixture.title,
      slug: fixture.slug,
      startsAt: fixture.startsAt,
      timeLabel,
      href: `/fixtures/${fixture.slug}#where-to-watch`,
      specials: matched,
    });
  }

  cards.sort((a, b) => {
    if (a.startsAt !== b.startsAt) return a.startsAt < b.startsAt ? -1 : 1;
    return a.title.localeCompare(b.title, "en");
  });
  return cards;
}
