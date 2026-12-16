import type { IntentActivity } from "./activity.ts";
import type { IntentKind } from "./paths.ts";

/** Venue fields enrichment reads — keep free of `@/` imports for node:test. */
type EnrichmentVenue = {
  name: string;
  hero_image?: unknown;
  has_big_screens?: boolean | null;
  has_live_audio?: boolean | null;
  has_generator_backup?: boolean | null;
  has_outdoor_area?: boolean | null;
  has_parking?: boolean | null;
  has_food_menu?: boolean | null;
  is_verified?: boolean | null;
  rating?: number | null;
  upcoming_screenings?:
    | { title: string; startsAt: string }[]
    | null;
};

export type IntentAmenityStat = {
  key: string;
  label: string;
  count: number;
};

export type IntentScreeningHighlight = {
  title: string;
  venueName: string;
  startsAt: string;
  /** Present on sport-scoped calendar rows so duplicate venue docs share one key. */
  venueSlug?: string;
  /** Events detail path when the row matches a CMS fixture. */
  href?: string | null;
};

export type IntentPageEnrichment = {
  amenityStats: IntentAmenityStat[];
  screeningHighlights: IntentScreeningHighlight[];
  verifiedCount: number;
  ratedCount: number;
  /** First venue with a usable hero for Open Graph, else null. */
  ogImageVenue: EnrichmentVenue | null;
};

export type IntentIndexPolicy = {
  indexable: boolean;
  /** Location slug to use in the canonical path. */
  canonicalLocationSlug: string;
  reason: "exact-matches" | "empty" | "city-fallback";
};

function countWhere(
  venues: readonly EnrichmentVenue[],
  predicate: (venue: EnrichmentVenue) => boolean,
): number {
  let total = 0;
  for (const venue of venues) {
    if (predicate(venue)) total += 1;
  }
  return total;
}

function hasHeroPhoto(venue: EnrichmentVenue): boolean {
  const image = venue.hero_image;
  if (!image || typeof image !== "object") return false;
  return Boolean((image as { asset?: unknown }).asset);
}

/** Aggregate CMS venue signals so intent pages are less purely templated. */
export function buildIntentEnrichment(
  intent: IntentKind,
  venues: readonly EnrichmentVenue[],
): IntentPageEnrichment {
  const amenityStats: IntentAmenityStat[] = [];

  if (intent === "watch") {
    const screens = countWhere(venues, (v) => Boolean(v.has_big_screens));
    const audio = countWhere(venues, (v) => Boolean(v.has_live_audio));
    const generator = countWhere(venues, (v) =>
      Boolean(v.has_generator_backup),
    );
    if (screens > 0) {
      amenityStats.push({
        key: "screens",
        label:
          screens === 1 ? "1 with big screens" : `${screens} with big screens`,
        count: screens,
      });
    }
    if (audio > 0) {
      amenityStats.push({
        key: "audio",
        label: audio === 1 ? "1 with live audio" : `${audio} with live audio`,
        count: audio,
      });
    }
    if (generator > 0) {
      amenityStats.push({
        key: "generator",
        label:
          generator === 1
            ? "1 with generator backup"
            : `${generator} with generator backup`,
        count: generator,
      });
    }
  } else {
    const outdoor = countWhere(venues, (v) => Boolean(v.has_outdoor_area));
    const parking = countWhere(venues, (v) => Boolean(v.has_parking));
    const food = countWhere(venues, (v) => Boolean(v.has_food_menu));
    if (outdoor > 0) {
      amenityStats.push({
        key: "outdoor",
        label:
          outdoor === 1
            ? "1 with outdoor space"
            : `${outdoor} with outdoor space`,
        count: outdoor,
      });
    }
    if (parking > 0) {
      amenityStats.push({
        key: "parking",
        label: parking === 1 ? "1 with parking" : `${parking} with parking`,
        count: parking,
      });
    }
    if (food > 0) {
      amenityStats.push({
        key: "food",
        label: food === 1 ? "1 with food" : `${food} with food`,
        count: food,
      });
    }
  }

  if (intent === "watch") {
    const parking = countWhere(venues, (v) => Boolean(v.has_parking));
    if (parking > 0 && !amenityStats.some((item) => item.key === "parking")) {
      amenityStats.push({
        key: "parking",
        label: parking === 1 ? "1 with parking" : `${parking} with parking`,
        count: parking,
      });
    }
  }

  const now = Date.now();
  const screeningHighlights: IntentScreeningHighlight[] = venues
    .flatMap((venue) =>
      (venue.upcoming_screenings ?? []).map((screening) => ({
        title: screening.title,
        venueName: venue.name,
        startsAt: screening.startsAt,
      })),
    )
    .filter((item) => {
      const ts = Date.parse(item.startsAt);
      return Number.isFinite(ts)
        ? ts >= now - 60 * 60 * 1000
        : Boolean(item.title);
    })
    .sort((a, b) => {
      const aTs = Date.parse(a.startsAt);
      const bTs = Date.parse(b.startsAt);
      if (!Number.isFinite(aTs) && !Number.isFinite(bTs)) return 0;
      if (!Number.isFinite(aTs)) return 1;
      if (!Number.isFinite(bTs)) return -1;
      return aTs - bTs;
    })
    .slice(0, 3);

  return {
    amenityStats,
    screeningHighlights,
    verifiedCount: countWhere(venues, (v) => Boolean(v.is_verified)),
    ratedCount: countWhere(
      venues,
      (v) => typeof v.rating === "number" && Number.isFinite(v.rating),
    ),
    ogImageVenue: venues.find((venue) => hasHeroPhoto(venue)) ?? null,
  };
}

/**
 * Empty pages and city-fallback suburb pages should not compete in the index.
 * Fallback pages canonicalize to the parent city URL.
 */
export function resolveIntentIndexPolicy(input: {
  locationSlug: string;
  parentSlug: string | null | undefined;
  venueCount: number;
  usedCityFallback: boolean;
}): IntentIndexPolicy {
  if (input.venueCount <= 0) {
    return {
      indexable: false,
      canonicalLocationSlug: input.locationSlug,
      reason: "empty",
    };
  }

  if (input.usedCityFallback && input.parentSlug) {
    return {
      indexable: false,
      canonicalLocationSlug: input.parentSlug,
      reason: "city-fallback",
    };
  }

  return {
    indexable: true,
    canonicalLocationSlug: input.locationSlug,
    reason: "exact-matches",
  };
}

/** Unique-ish intro paragraphs for the detail hero. */
function isJohannesburgLocation(title: string, slug?: string | null): boolean {
  if (slug?.trim().toLowerCase() === "johannesburg") return true;
  return title.trim().toLowerCase() === "johannesburg";
}

export function buildIntentIntroParagraphs(input: {
  intent: IntentKind;
  activity: IntentActivity;
  locationTitle: string;
  locationSlug?: string | null;
  venueCount: number;
  usedCityFallback: boolean;
  cityTitle?: string | null;
  enrichment: IntentPageEnrichment;
}): string[] {
  const {
    intent,
    activity,
    locationTitle,
    venueCount,
    usedCityFallback,
    cityTitle,
    enrichment,
  } = input;
  const paragraphs: string[] = [];

  if (
    intent === "play" &&
    activity.slug === "basketball" &&
    isJohannesburgLocation(locationTitle, input.locationSlug) &&
    venueCount > 0 &&
    !usedCityFallback
  ) {
    const outdoor =
      enrichment.amenityStats.find((item) => item.key === "outdoor")?.count ?? 0;
    const parking =
      enrichment.amenityStats.find((item) => item.key === "parking")?.count ?? 0;
    const outdoorLine =
      outdoor > 0
        ? `${outdoor} with outdoor space and ${parking} with parking`
        : `${parking} with parking`;
    paragraphs.push(
      `Johannesburg mixes indoor gyms and open-air hoops, and this page lists basketball courts in Johannesburg you can compare before you travel. LeagueSports currently shows ${venueCount} venues — ${outdoorLine} — so when you search for basketball courts near me you can see what suits your squad. Open a listing for hours and contact details; popular picks include [Zoo Lake Basketball Courts](/venues/zoo-lake-basketball-courts) and [University Road Basketball Courts](/venues/university-road-basketball-courts). To start a session, message the club from the venue page or use LeagueSports scoring when it is enabled. For nearby suburbs see [basketball in Midrand](/play/basketball/midrand) and [Illovo](/play/basketball/illovo).`,
    );
    return paragraphs;
  }

  if (venueCount <= 0) {
    paragraphs.push(
      `We do not have a confirmed ${activity.name} ${intent} venue in ${locationTitle} yet. Browse nearby suburbs below, or check the full venues directory while we expand coverage.`,
    );
    return paragraphs;
  }

  // Watch city hubs say the counts once, in the stat strip — not again here.
  if (intent === "watch") {
    if (usedCityFallback && cityTitle) {
      paragraphs.push(
        `Looking to watch ${activity.name} in ${locationTitle}? We have not mapped a direct match in that suburb yet, so these are the strongest bars and fan zones nearby in ${cityTitle}.`,
      );
    } else {
      paragraphs.push(
        `Looking for somewhere to watch ${activity.name} in ${locationTitle}? These listings are bars and fan zones tagged for live ${activity.name}.`,
      );
    }
    paragraphs.push(
      "Open a venue for the address and amenities before you head out.",
    );
    return paragraphs;
  }

  if (usedCityFallback && cityTitle) {
    paragraphs.push(
      `Looking to play ${activity.name} in ${locationTitle}? We have not mapped a direct match in that suburb yet, so these are the strongest courts and clubs nearby in ${cityTitle}.`,
    );
  } else {
    paragraphs.push(
      `Looking for somewhere to play ${activity.name} in ${locationTitle}? LeagueSports currently lists ${venueCount} ${venueCount === 1 ? "venue" : "venues"} hosting ${activity.name} — compare courts, clubs, and facilities, then book or start a session.`,
    );
  }

  const signalBits: string[] = [];
  if (enrichment.verifiedCount > 0) {
    signalBits.push(
      `${enrichment.verifiedCount} verified ${enrichment.verifiedCount === 1 ? "listing" : "listings"}`,
    );
  }
  for (const stat of enrichment.amenityStats.slice(0, 3)) {
    signalBits.push(stat.label);
  }

  if (signalBits.length > 0) {
    paragraphs.push(
      `From the current listings: ${signalBits.join("; ")}. Open a venue page for address, contact details, and the latest amenities.`,
    );
  } else {
    paragraphs.push(
      `Open a venue page for address, contact details, and the latest amenities before you head out.`,
    );
  }

  return paragraphs;
}
