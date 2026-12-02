import {
  groupScreeningVenuesByArea,
  screeningAreaLabel,
  type ScreeningVenueGroup,
  type ScreeningVenueRef,
} from "../events/screening-venues.ts";
import { WATCH_FIXTURE_SLATE } from "./watch-fixture-card.ts";
import { watchSuburbChips } from "./watch-hub.ts";
import {
  normalizeFixtureKey,
  type UpcomingFixture,
} from "../sports/events-feed.ts";

export type WatchAreaGridFlags = {
  suburb: string;
  hasBigScreen: boolean;
  hasFood: boolean;
};

/**
 * Quick filters the venue documents can drive.
 * Suburb is `address.suburb`. Big screen and food are real amenity booleans.
 */
export const WATCH_AREA_QUICK_FILTERS = [
  { id: "bigScreen", label: "Big screen", field: "has_big_screens" },
  { id: "food", label: "Food", field: "has_food_menu" },
] as const;

/**
 * Requested filter the CMS cannot support.
 * Kept here so the page and the PR description stay in sync with the data.
 */
export const WATCH_AREA_DROPPED_FILTERS = [
  {
    id: "booking",
    field: "bookingUrl",
    reason:
      "No venue document stores bookingUrl, contact.bookingUrl, or contactInfo.bookingUrl, and there is no bookings boolean. Phone and website are contact fields, so they cannot drive a booking filter. Reserve still uses a booking URL, then WhatsApp, then the venue phone when one of those exists.",
  },
] as const;

const SPORT_POSTER_FILL: Record<string, string> = {
  rugby: "#007a33",
  soccer: "#0c4a6e",
  football: "#0c4a6e",
  cricket: "#92400e",
  motorsport: "#9f1239",
  f1: "#9f1239",
  "formula-1": "#9f1239",
  golf: "#3f6212",
  tennis: "#0f766e",
  padel: "#065f46",
  darts: "#92400e",
};

/** Right-hand fill on the sport/area poster. A neutral panel, not a place colour. */
export const WATCH_AREA_POSTER_FILL = "#18181b";

/** Bars shown before "Show more" inside an expanded fixture row. */
export const WATCH_FIXTURE_BAR_PREVIEW = 3;

export function watchFixtureBarLabel(count: number): string {
  const n = Number.isFinite(count) ? Math.max(0, Math.trunc(count)) : 0;
  return `${n} ${n === 1 ? "bar" : "bars"}`;
}

/** The next fixture is the first row. Later rows start collapsed. */
export function watchFixtureStartsExpanded(index: number): boolean {
  return index === 0;
}

export function watchAreaCountLabel(count: number, noun: "venue" | "fixture"): string {
  const n = Number.isFinite(count) ? Math.max(0, Math.trunc(count)) : 0;
  if (noun === "venue") return `${n} ${n === 1 ? "venue" : "venues"}`;
  return `${n} upcoming ${n === 1 ? "fixture" : "fixtures"}`;
}

/** Sport half of the hero poster. Unknown sports use the fixture-card slate. */
export function watchAreaPosterFill(
  ...slugs: (string | null | undefined)[]
): string {
  for (const slug of slugs) {
    const key = (slug ?? "").trim().toLowerCase();
    const fill = key ? SPORT_POSTER_FILL[key] : undefined;
    if (fill) return fill;
  }
  return WATCH_FIXTURE_SLATE;
}

export function filterWatchAreaVenues<T extends WatchAreaGridFlags>(
  venues: readonly T[],
  input: { suburb: string | null; bigScreen: boolean; food: boolean },
): T[] {
  const suburb = input.suburb?.trim().toLowerCase() || null;
  return venues.filter((venue) => {
    if (suburb && venue.suburb.trim().toLowerCase() !== suburb) return false;
    if (input.bigScreen && !venue.hasBigScreen) return false;
    if (input.food && !venue.hasFood) return false;
    return true;
  });
}

/** Chips to render. A filter stays off the row when this page has nothing to match. */
export function watchAreaFilterAvailability<T extends WatchAreaGridFlags>(
  venues: readonly T[],
): { suburbs: string[]; bigScreen: boolean; food: boolean } {
  const suburbs = watchSuburbChips(venues.map((venue) => venue.suburb));
  return {
    suburbs: suburbs.length > 1 ? suburbs : [],
    bigScreen: venues.some((venue) => venue.hasBigScreen),
    food: venues.some((venue) => venue.hasFood),
  };
}

export function matchWatchAreaFixture(
  fixtures: readonly UpcomingFixture[],
  key: string,
): UpcomingFixture | null {
  const needle = key.trim();
  if (!needle) return null;
  return (
    fixtures.find(
      (fixture) => normalizeFixtureKey(fixture.title, fixture.startsAt) === needle,
    ) ?? null
  );
}

/**
 * Venues for one fixture card.
 * Global fixture venues keep their own city. Local screenings missing from
 * that list are added with the area already on the local venue.
 */
export function venuesForWatchAreaFixture(input: {
  fixture: UpcomingFixture | null;
  localVenueSlugs: readonly string[];
  localVenues: readonly { slug: string; name: string; area: string }[];
}): ScreeningVenueRef[] {
  const localBySlug = new Map(
    input.localVenues.map((venue) => [venue.slug.trim().toLowerCase(), venue]),
  );
  const seen = new Set<string>();
  const refs: ScreeningVenueRef[] = [];

  function push(slug: string, name: string, area: string) {
    const key = slug.trim().toLowerCase();
    if (!key || seen.has(key)) return;
    const label = name.replace(/\s+/g, " ").trim() || slug.trim();
    seen.add(key);
    refs.push({
      slug: slug.trim(),
      name: label,
      area: screeningAreaLabel(area),
    });
  }

  if (input.fixture) {
    for (const venue of input.fixture.venues) {
      const local = localBySlug.get(venue.slug.trim().toLowerCase());
      push(
        venue.slug,
        venue.name || local?.name || venue.slug,
        venue.city || local?.area || "",
      );
    }
  }

  const wanted = new Set(
    input.localVenueSlugs.map((slug) => slug.trim().toLowerCase()).filter(Boolean),
  );
  for (const venue of input.localVenues) {
    if (!wanted.has(venue.slug.trim().toLowerCase())) continue;
    push(venue.slug, venue.name, venue.area);
  }

  return refs;
}

export function groupWatchAreaFixtureVenues(
  venues: readonly ScreeningVenueRef[],
  hostSlug?: string | null,
  pageCity?: string | null,
): ScreeningVenueGroup<ScreeningVenueRef>[] {
  return groupScreeningVenuesByArea(venues, hostSlug, pageCity);
}
