import type { FeaturedHomeVenue } from "../venues/featured-home.ts";
import type { VenueSpecial } from "../../sanity/schemaTypes/special.ts";
import {
  reserveHrefForSpecial,
  reserveHrefForVenue,
  reserveMessageForSpecial,
  specialMatchesFixtureVenue,
  type SpecialFixtureRef,
} from "../specials/match.ts";

/** How many screening venues to show before "Show more". The rest stay on the page. */
export const SCREENING_VENUE_PREVIEW = 8;

export type ScreeningVenueRef = {
  slug: string;
  name: string;
  /** Metro / city. Empty becomes "Other". */
  area: string;
};

export type ScreeningVenueGroup<T> = {
  area: string;
  venues: T[];
};

export type ScreeningVenueOffer = {
  id: string;
  title: string;
  offer: string;
  imageUrl: string | null;
  imageAlt: string | null;
  href: string | null;
};

export type ScreeningVenueCard = FeaturedHomeVenue & {
  offers: ScreeningVenueOffer[];
  /** Reserve target when the venue has no current special. */
  reserveHref: string | null;
};

export function screeningAreaLabel(city: string | null | undefined): string {
  const area = city?.replace(/\s+/g, " ").trim() ?? "";
  return area || "Other";
}

/**
 * Suburb line for a bar inside a city group.
 * Drops the city when the place line already ends with it, so the group
 * heading is the only city label.
 */
export function screeningVenueSuburb(
  place: string | null | undefined,
  area: string,
): string | null {
  const text = place?.replace(/\s+/g, " ").trim() ?? "";
  if (!text) return null;
  const city = area.replace(/\s+/g, " ").trim();
  if (city && text.toLowerCase() === city.toLowerCase()) return null;
  if (city) {
    const suffix = `, ${city}`.toLowerCase();
    if (text.toLowerCase().endsWith(suffix)) {
      const suburb = text.slice(0, text.length - suffix.length).trim();
      return suburb || null;
    }
  }
  return text;
}

/**
 * Every screening venue, grouped by area.
 * Host stays first inside its area. Areas sort A–Z.
 * `preferredArea` (a watch page's own city) is pinned first; the rest stay A–Z.
 * Omit it on event pages, which have no page city.
 * Nothing is dropped for count or city.
 */
export function groupScreeningVenuesByArea<T extends ScreeningVenueRef>(
  venues: readonly T[],
  hostSlug?: string | null,
  preferredArea?: string | null,
): ScreeningVenueGroup<T>[] {
  const host = hostSlug?.trim().toLowerCase() ?? "";
  const groups = new Map<string, ScreeningVenueGroup<T>>();
  const seen = new Set<string>();

  for (const venue of venues) {
    const slug = venue.slug.trim();
    const key = slug.toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(slug.toLowerCase());
    const area = screeningAreaLabel(venue.area);
    const group = groups.get(area.toLowerCase()) ?? { area, venues: [] };
    group.venues.push(venue);
    groups.set(area.toLowerCase(), group);
  }

  const pinned = preferredArea?.replace(/\s+/g, " ").trim().toLowerCase() ?? "";
  return [...groups.values()]
    .sort((a, b) => {
      if (pinned) {
        const aPin = a.area.toLowerCase() === pinned ? 0 : 1;
        const bPin = b.area.toLowerCase() === pinned ? 0 : 1;
        if (aPin !== bPin) return aPin - bPin;
      }
      return a.area.localeCompare(b.area, "en");
    })
    .map((group) => ({
      area: group.area,
      venues: [...group.venues].sort((a, b) => {
        const aHost = host && a.slug.trim().toLowerCase() === host ? 0 : 1;
        const bHost = host && b.slug.trim().toLowerCase() === host ? 0 : 1;
        if (aHost !== bHost) return aHost - bHost;
        return a.name.localeCompare(b.name, "en");
      }),
    }));
}

export function previewScreeningGroups<T>(
  groups: readonly ScreeningVenueGroup<T>[],
  limit = SCREENING_VENUE_PREVIEW,
): { groups: ScreeningVenueGroup<T>[]; hiddenCount: number; total: number } {
  const total = groups.reduce((sum, group) => sum + group.venues.length, 0);
  const cap = Number.isFinite(limit) ? Math.max(0, Math.trunc(limit)) : 0;
  if (total <= cap) {
    return {
      groups: groups.map((group) => ({ area: group.area, venues: [...group.venues] })),
      hiddenCount: 0,
      total,
    };
  }

  let remaining = cap;
  const shown: ScreeningVenueGroup<T>[] = [];
  for (const group of groups) {
    if (remaining <= 0) break;
    const venues = group.venues.slice(0, remaining);
    remaining -= venues.length;
    if (venues.length > 0) shown.push({ area: group.area, venues });
  }
  const shownCount = shown.reduce((sum, group) => sum + group.venues.length, 0);
  return { groups: shown, hiddenCount: total - shownCount, total };
}

export function decorateScreeningGroups(
  groups: readonly ScreeningVenueGroup<FeaturedHomeVenue>[],
  fixture: SpecialFixtureRef,
  specials: readonly VenueSpecial[],
  now: Date,
): ScreeningVenueGroup<ScreeningVenueCard>[] {
  return groups.map((group) => ({
    area: group.area,
    venues: group.venues.map((venue) => {
      const message = reserveMessageForSpecial(
        {
          title: fixture.title,
          eventTitle: fixture.title,
          eventStartsAt: fixture.startsAt,
        },
        fixture,
      );
      const matched = specials.filter((special) =>
        specialMatchesFixtureVenue(special, fixture, venue.slug, now),
      );
      const offers: ScreeningVenueOffer[] = matched.map((special) => ({
        id: special.id,
        title: special.title,
        offer: special.offer,
        imageUrl: special.imageUrl,
        imageAlt: special.imageAlt,
        href: reserveHrefForSpecial(special, message),
      }));
      return {
        ...venue,
        offers,
        reserveHref: offers.length === 0 ? reserveHrefForVenue(venue, message) : null,
      };
    }),
  }));
}
