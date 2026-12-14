import { CITY_DIRECTORY } from "../../data/cities.ts";
import { activityQuerySlugs } from "../intent/activity.ts";
import { intentPath } from "../intent/paths.ts";
import {
  VENUE_NAME_SEARCH_LIMIT,
  VENUE_NAME_SEARCH_MIN,
  capVenueNameSearchResults,
  normalizeVenueNameQuery,
  venueNameMatchTerm,
} from "../search/nameSearch.ts";
import { SPORT_CATALOG } from "../sports/catalog.ts";
import { isHubPlayDashboardSport } from "../sports/hub-ia.ts";
import {
  UPCOMING_GRACE_MS,
  type UpcomingFixture,
} from "../sports/events-feed.ts";

/** Minimum characters before /venues name search runs. */
export const VENUE_HUB_SEARCH_MIN = VENUE_NAME_SEARCH_MIN;

/** Typeahead cap — never a catalog dump. */
export const VENUE_HUB_SEARCH_LIMIT = VENUE_NAME_SEARCH_LIMIT;

/** Venues with a screening in the next ~72h. */
export const VENUE_HUB_ON_NOW_LIMIT = 8;

/** How far ahead “on now / upcoming” looks. */
export const VENUE_HUB_ON_NOW_WINDOW_MS = 72 * 60 * 60 * 1000;

/** Fetch cap before sport-filter — hub upcoming list, not the catalog. */
export const VENUE_HUB_FIXTURE_FETCH_LIMIT = 48;

/** Scannable fixture tiles on the hub. */
export const VENUE_HUB_EVENT_TILE_LIMIT = 6;

/** Signed-in follow pins on the hub — never the uncapped API list. */
export const VENUE_HUB_FAVOURITES_LIMIT = 8;

/** City used for play-only dashboard sports so chips stay on SEO landings. */
export const VENUE_HUB_PLAY_SEO_CITY = "johannesburg";

/** Recommended venues — city heuristic or nationwide popular. */
export const VENUE_HUB_RECOMMENDED_LIMIT = 6;

/**
 * Over-fetch before slug dedupe + photo preference so duplicate CMS docs
 * (same slug, different `_id`) and photo-less watch bars don’t fill the grid.
 */
export const VENUE_HUB_RECOMMENDED_FETCH_LIMIT = 24;

/** Signed-in empty copy — reuse venue follow, no new favourite concept. */
export const VENUE_HUB_FAVOURITES_EMPTY = "Follow a venue to pin it here.";

export type VenueHubSearchHit = {
  cmsId: string;
  name: string;
  slug: string;
  city: string | null;
};

export type VenueHubOnNowCard = {
  venueName: string;
  venueSlug: string;
  city: string | null;
  fixtureTitle: string;
  fixtureSlug: string;
  startsAt: string;
  sportSlug: string | null;
};

export type VenueHubDirectoryGroup = "intent" | "cities" | "sports";

export type VenueHubDirectoryLink = {
  href: string;
  label: string;
  group: VenueHubDirectoryGroup;
};

export type VenueHubFavouritesSection =
  | { visible: false }
  | { visible: true; empty: true; copy: string }
  | { visible: true; empty: false };

export const normalizeVenueHubQuery = normalizeVenueNameQuery;
export const venueHubMatchTerm = venueNameMatchTerm;
export const capVenueHubSearchResults = capVenueNameSearchResults;

export function fixtureMatchesHubSport(
  fixture: Pick<UpcomingFixture, "sportSlug">,
  sportSlug: string | null | undefined,
): boolean {
  if (!sportSlug?.trim()) return true;
  const variants = activityQuerySlugs(sportSlug).map((slug) =>
    slug.toLowerCase(),
  );
  if (variants.length === 0) return true;
  const current = fixture.sportSlug?.trim().toLowerCase();
  return Boolean(current && variants.includes(current));
}

export function filterHubEventTiles(
  fixtures: UpcomingFixture[],
  sportSlug: string | null | undefined,
  limit: number = VENUE_HUB_EVENT_TILE_LIMIT,
): UpcomingFixture[] {
  return fixtures
    .filter((fixture) => fixtureMatchesHubSport(fixture, sportSlug))
    .slice(0, limit);
}

function fixtureStartMs(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const time = new Date(iso).getTime();
  return Number.isNaN(time) ? null : time;
}

/**
 * Unique venues screening something in the next 48–72h.
 * Earliest fixture per venue; capped so the hub never lists the catalog.
 */
export function buildOnNowCards(
  fixtures: UpcomingFixture[],
  now: Date = new Date(),
  options: { windowMs?: number; limit?: number } = {},
): VenueHubOnNowCard[] {
  const windowMs = options.windowMs ?? VENUE_HUB_ON_NOW_WINDOW_MS;
  const limit = options.limit ?? VENUE_HUB_ON_NOW_LIMIT;
  const nowMs = now.getTime();
  const until = nowMs + windowMs;
  const byVenue = new Map<string, VenueHubOnNowCard>();

  for (const fixture of fixtures) {
    const start = fixtureStartMs(fixture.startsAt);
    if (start === null) continue;
    if (start < nowMs - UPCOMING_GRACE_MS || start > until) continue;
    if (!fixture.startsAt) continue;

    for (const venue of fixture.venues) {
      const slug = venue.slug?.trim();
      const name = venue.name?.trim();
      if (!slug || !name) continue;

      const existing = byVenue.get(slug);
      const next: VenueHubOnNowCard = {
        venueName: name,
        venueSlug: slug,
        city: venue.city?.trim() || null,
        fixtureTitle: fixture.title,
        fixtureSlug: fixture.slug,
        startsAt: fixture.startsAt,
        sportSlug: fixture.sportSlug,
      };
      if (!existing) {
        byVenue.set(slug, next);
        continue;
      }
      const existingStart = fixtureStartMs(existing.startsAt);
      if (existingStart === null || start < existingStart) {
        byVenue.set(slug, next);
      }
    }
  }

  return [...byVenue.values()]
    .sort((a, b) => {
      const aStart = fixtureStartMs(a.startsAt) ?? Number.POSITIVE_INFINITY;
      const bStart = fixtureStartMs(b.startsAt) ?? Number.POSITIVE_INFINITY;
      return aStart - bStart;
    })
    .slice(0, limit);
}

/**
 * Keep the first row per slug. Callers should sort photo/rating-first so the
 * kept duplicate is the better card.
 */
export function dedupeVenuesBySlug<T extends { slug: string }>(
  venues: T[],
): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const venue of venues) {
    const slug = venue.slug.trim().toLowerCase();
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    out.push(venue);
  }
  return out;
}

/** Prefer CMS hero, then any Play sport with an image asset. */
export function venueHasCardPhoto(venue: {
  hero_image?: unknown;
  sports?: Array<{ image?: unknown } | null> | null;
}): boolean {
  if (hasImageAsset(venue.hero_image)) return true;
  for (const sport of venue.sports ?? []) {
    if (sport && hasImageAsset(sport.image)) return true;
  }
  return false;
}

function hasImageAsset(source: unknown): boolean {
  if (!source || typeof source !== "object") return false;
  const asset = (source as { asset?: { _ref?: unknown; url?: unknown } }).asset;
  return typeof asset?._ref === "string" || typeof asset?.url === "string";
}

/**
 * Photo-first, then rating, then name — stable companion to recommended GROQ.
 */
export function rankRecommendedVenues<
  T extends {
    slug: string;
    name: string;
    rating?: number | null;
    hero_image?: unknown;
    sports?: Array<{ image?: unknown } | null> | null;
  },
>(venues: T[]): T[] {
  return [...venues].sort((a, b) => {
    const photoDelta =
      Number(venueHasCardPhoto(b)) - Number(venueHasCardPhoto(a));
    if (photoDelta !== 0) return photoDelta;
    const ratingDelta = (b.rating ?? 0) - (a.rating ?? 0);
    if (ratingDelta !== 0) return ratingDelta;
    return a.name.localeCompare(b.name);
  });
}

export function resolveRecommendedCity(input: {
  locationSlug?: string | null;
  citySlug?: string | null;
  followedVenueCities?: Array<{ citySlug?: string | null }>;
}): string | null {
  const fromQuery = input.locationSlug?.trim() || input.citySlug?.trim() || "";
  if (fromQuery) return fromQuery;

  const counts = new Map<string, number>();
  for (const row of input.followedVenueCities ?? []) {
    const slug = row.citySlug?.trim();
    if (!slug) continue;
    counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }

  let best: string | null = null;
  let bestCount = 0;
  for (const [slug, count] of counts) {
    if (count > bestCount) {
      best = slug;
      bestCount = count;
    }
  }
  return best;
}

export function favouritesSection(input: {
  signedIn: boolean;
  followedCount: number;
}): VenueHubFavouritesSection {
  if (!input.signedIn) return { visible: false };
  if (input.followedCount <= 0) {
    return {
      visible: true,
      empty: true,
      copy: VENUE_HUB_FAVOURITES_EMPTY,
    };
  }
  return { visible: true, empty: false };
}

export function capVenueHubFavourites<T>(venues: T[]): T[] {
  return venues.slice(0, VENUE_HUB_FAVOURITES_LIMIT);
}

/** True when the request likely has a session — guests skip Railway auth/follows. */
export function shouldLoadVenueHubSession(cookieHeader: string): boolean {
  return cookieHeader.trim().length > 0;
}

function playSportDirectoryHref(slug: string): string {
  if (isHubPlayDashboardSport(slug)) {
    return intentPath("play", slug, VENUE_HUB_PLAY_SEO_CITY);
  }
  return intentPath("play", slug);
}

/**
 * Footer directory links — crawlable Watch / Play / city / sport SEO routes only.
 * Never `/venues` catalog query strings and never an inline venue list.
 */
export function venueHubDirectoryLinks(): VenueHubDirectoryLink[] {
  const links: VenueHubDirectoryLink[] = [
    { href: "/watch", label: "Watch", group: "intent" },
    { href: "/play", label: "Play", group: "intent" },
  ];

  for (const city of CITY_DIRECTORY) {
    links.push({
      href: intentPath("watch", "rugby", city.slug),
      label: city.name,
      group: "cities",
    });
  }

  for (const sport of SPORT_CATALOG) {
    if (sport.capabilities.includes("watch")) {
      links.push({
        href: intentPath("watch", sport.slug),
        label: sport.name,
        group: "sports",
      });
      continue;
    }
    if (sport.capabilities.includes("play")) {
      links.push({
        href: playSportDirectoryHref(sport.slug),
        label: sport.name,
        group: "sports",
      });
    }
  }

  return links;
}

export function isVenueHubDirectoryHref(href: string): boolean {
  if (href === "/watch" || href === "/play") return true;
  if (/^\/watch\/[^/]+(?:\/[^/]+)?$/.test(href)) return true;
  const play = href.match(/^\/play\/([^/]+)(?:\/([^/]+))?$/);
  if (!play?.[1]) return false;
  const sport = play[1];
  const location = play[2];
  if (isHubPlayDashboardSport(sport) && !location) return false;
  return true;
}

export type VenueFinderLink = { slug: string; label: string; href: string };

/** Sport tiles for the /venues finder hero, filtered to the chosen intent. */
export function venueFinderSports(intent: "watch" | "play"): VenueFinderLink[] {
  return SPORT_CATALOG.filter((sport) =>
    sport.capabilities.includes(intent),
  ).map((sport) => ({
    slug: sport.slug,
    label: sport.name,
    href:
      intent === "play"
        ? playSportDirectoryHref(sport.slug)
        : intentPath("watch", sport.slug),
  }));
}

/** City chips for the /venues finder hero. */
export function venueFinderCities(intent: "watch" | "play"): VenueFinderLink[] {
  return CITY_DIRECTORY.map((city) => ({
    slug: city.slug,
    label: city.name,
    href:
      intent === "play"
        ? `/venues?intent=play&location=${encodeURIComponent(city.slug)}`
        : intentPath("watch", city.slug),
  }));
}
