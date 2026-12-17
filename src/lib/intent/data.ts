import { sanityClient } from "@/sanity/client";
import {
  mapVenueRow,
  VENUE_IN_LOCATION,
  VENUE_PROJECTION,
  type VenueDetail,
  type VenueRow,
} from "@/services/venueQuery";
import { resolveSportSlug } from "../sports/catalog.ts";
import {
  activityDisplayName,
  activitySupportsIntent,
  buildIntentActivity,
  isAllowlistedActivitySlug,
  type IntentActivity,
} from "./activity.ts";
import { isWatchHubSport, orderWatchSports } from "./watch-hub.ts";
import { collectIndexedIntentPairs } from "./indexed-pairs.ts";
import type { IntentKind } from "./paths.ts";

export type IntentLocation = {
  id: string;
  slug: string;
  title: string;
  type?: string | null;
  parentSlug?: string | null;
  parentTitle?: string | null;
};

export type IntentVenueResults = {
  venues: VenueDetail[];
  usedCityFallback: boolean;
  suburbTitle: string | null;
  cityTitle: string | null;
};

export type IntentChoice = {
  id: string;
  slug: string;
  name: string;
  kind: "sport" | "series";
  sportSlug?: string | null;
};

async function fetchVenuesForIntent(
  intent: IntentKind,
  location: string,
  querySlugs: string[],
): Promise<VenueDetail[]> {
  if (!location || querySlugs.length === 0) return [];

  const rows = await sanityClient.fetch<VenueRow[]>(
    intent === "watch"
      ? `*[
          _type == "venue" &&
          count((broadcasts[]->slug.current)[@ in $sportSlugs]) > 0 &&
          ${VENUE_IN_LOCATION}
        ] | order(name asc) {
          ${VENUE_PROJECTION}
        }`
      : `*[
          _type == "venue" &&
          count((sports[]->slug.current)[@ in $sportSlugs]) > 0 &&
          ${VENUE_IN_LOCATION}
        ] | order(name asc) {
          ${VENUE_PROJECTION}
        }`,
    { location, sportSlugs: querySlugs },
  );

  return rows.map(mapVenueRow).filter((v): v is VenueDetail => v !== null);
}

export async function getLocationBySlug(
  slug: string,
): Promise<IntentLocation | null> {
  if (!slug) return null;

  return sanityClient.fetch<IntentLocation | null>(
    `*[_type == "location" && slug.current == $slug][0] {
      "id": _id,
      "slug": slug.current,
      "title": title,
      "type": type,
      "parentSlug": parent->slug.current,
      "parentTitle": parent->title,
    }`,
    { slug },
  );
}

export async function resolveActivityFromCms(
  slug: string,
  intent?: IntentKind,
): Promise<IntentActivity | null> {
  if (!slug) return null;

  const [series, sport] = await Promise.all([
    sanityClient.fetch<{
      slug: string;
      name: string;
      sportSlug: string | null;
    } | null>(
      `*[_type == "series" && slug.current == $slug][0] {
        "slug": slug.current,
        "name": name,
        "sportSlug": sport->slug.current,
      }`,
      { slug },
    ),
    sanityClient.fetch<{ slug: string; name: string } | null>(
      `*[_type == "sport" && slug.current == $slug][0] {
        "slug": slug.current,
        "name": name,
      }`,
      { slug },
    ),
  ]);

  let activity: IntentActivity | null = null;

  if (series?.slug) {
    activity = buildIntentActivity({
      slug: series.slug,
      name: series.name,
      kind: "series",
      sportSlug: series.sportSlug,
    });
  } else if (sport?.slug) {
    activity = buildIntentActivity({
      slug: sport.slug,
      name: sport.name,
      kind: "sport",
      sportSlug: sport.slug,
    });
  } else if (isAllowlistedActivitySlug(slug)) {
    // Catalog sport or SERIES_TO_SPORT alias without a CMS document yet.
    activity = buildIntentActivity({ slug, name: activityDisplayName(slug) });
  }

  if (!activity) return null;
  if (intent && !activitySupportsIntent(activity, intent)) return null;
  return activity;
}

export async function getVenuesByLocationAndActivityWithFallback(
  intent: IntentKind,
  locationSlug: string,
  activity: IntentActivity,
  location: IntentLocation | null,
): Promise<IntentVenueResults> {
  const parentSlug = location?.parentSlug ?? null;
  const isSuburb = location?.type === "suburb" || Boolean(parentSlug);
  const querySlugs = activity.querySlugs;

  const exact = await fetchVenuesForIntent(intent, locationSlug, querySlugs);

  if (exact.length > 0 || !isSuburb || !parentSlug) {
    return {
      venues: exact,
      usedCityFallback: false,
      suburbTitle: isSuburb ? (location?.title ?? null) : null,
      cityTitle: location?.parentTitle ?? null,
    };
  }

  const nearby = await fetchVenuesForIntent(intent, parentSlug, querySlugs);

  return {
    venues: nearby,
    usedCityFallback: nearby.length > 0,
    suburbTitle: location?.title ?? null,
    cityTitle: location?.parentTitle ?? parentSlug,
  };
}

/** Every watch-tagged venue in a city or suburb. City hub uses this unscoped list. */
export async function getWatchVenuesInLocation(
  locationSlug: string,
): Promise<VenueDetail[]> {
  if (!locationSlug) return [];

  const rows = await sanityClient.fetch<VenueRow[]>(
    `*[_type == "venue" && count(broadcasts) > 0 && ${VENUE_IN_LOCATION}] | order(name asc) {
      ${VENUE_PROJECTION}
    }`,
    { location: locationSlug },
  );

  return rows.map(mapVenueRow).filter((v): v is VenueDetail => v !== null);
}

/** Every venue in a city or suburb that hosts at least one sport (Play). */
export async function getPlayVenuesInLocation(
  locationSlug: string,
): Promise<VenueDetail[]> {
  if (!locationSlug) return [];

  const rows = await sanityClient.fetch<VenueRow[]>(
    `*[_type == "venue" && count(sports) > 0 && ${VENUE_IN_LOCATION}] | order(name asc) {
      ${VENUE_PROJECTION}
    }`,
    { location: locationSlug },
  );

  return rows.map(mapVenueRow).filter((v): v is VenueDetail => v !== null);
}

/**
 * Sports that have at least one broadcast venue in this city. Used for
 * sibling links on a sport hub, where the page query is already sport-scoped.
 */
export async function listWatchSportsInLocation(
  locationSlug: string,
): Promise<{ slug: string; name: string }[]> {
  if (!locationSlug) return [];

  const rows = await sanityClient.fetch<{ slug: string | null; name: string | null }[]>(
    `*[_type == "sport" && count(*[
      _type == "venue" &&
      ^._id in broadcasts[]._ref &&
      (
        address.suburb->slug.current == $location ||
        address.city->slug.current == $location ||
        location->slug.current == $location ||
        location->parent->slug.current == $location
      )
    ]) > 0] | order(name asc) {
      "slug": slug.current,
      name
    }`,
    { location: locationSlug },
  );

  const sports = (rows ?? []).flatMap((row) => {
    const raw = (row.slug ?? "").trim().toLowerCase();
    const slug = resolveSportSlug(raw);
    if (!slug || !isWatchHubSport(slug)) return [];
    const name =
      raw === slug ? activityDisplayName(slug, row.name) : activityDisplayName(slug);
    return [{ slug, name }];
  });

  return orderWatchSports(sports);
}

export async function listWatchActivities(): Promise<IntentChoice[]> {
  const [sports, series] = await Promise.all([
    sanityClient.fetch<IntentChoice[]>(
      `*[_type == "sport" &&
        count(*[_type == "venue" && defined(broadcasts) && ^._id in broadcasts[]._ref]) > 0
      ] | order(name asc) {
        "id": _id,
        "name": name,
        "slug": slug.current,
        "kind": "sport",
        "sportSlug": slug.current,
      }`,
    ),
    sanityClient.fetch<IntentChoice[]>(
      `*[_type == "series" && defined(slug.current)] | order(name asc) {
        "id": _id,
        "name": name,
        "slug": slug.current,
        "kind": "series",
        "sportSlug": sport->slug.current,
      }`,
    ),
  ]);

  return [...(sports ?? []), ...(series ?? [])].filter((item) => item.slug);
}

export async function listPlaySports(): Promise<IntentChoice[]> {
  const sports = await sanityClient.fetch<IntentChoice[]>(
    `*[_type == "sport" &&
      count(*[_type == "venue" && defined(sports) && ^._id in sports[]._ref]) > 0
    ] | order(name asc) {
      "id": _id,
      "name": name,
      "slug": slug.current,
      "kind": "sport",
      "sportSlug": slug.current,
    }`,
  );
  return (sports ?? []).filter((item) => item.slug);
}

/**
 * Suburbs that have at least one matching venue for this activity.
 *
 * Starts from venues (indexed filter) and collects location refs, instead of
 * a nested `count(*[_type == "venue" …])` per suburb — that pattern was the
 * multi-second cold path on Watch/Play sport landings.
 */
export async function listLocationsForActivity(
  intent: IntentKind,
  activity: IntentActivity,
): Promise<IntentLocation[]> {
  const sportSlugs = activity.querySlugs;
  if (sportSlugs.length === 0) return [];

  const refFilter =
    intent === "watch"
      ? `count((broadcasts[]->slug.current)[@ in $sportSlugs]) > 0`
      : `count((sports[]->slug.current)[@ in $sportSlugs]) > 0`;

  const locationIds = await sanityClient.fetch<(string | null)[]>(
    `array::unique(
      *[_type == "venue" && ${refFilter}]{
        "ids": [
          location._ref,
          location->parent._ref,
          address.suburb._ref,
          address.city._ref
        ]
      }.ids[]
    )`,
    { sportSlugs },
  );

  const ids = (locationIds ?? []).filter(
    (id): id is string => typeof id === "string" && id.length > 0,
  );
  if (ids.length === 0) return [];

  return sanityClient.fetch<IntentLocation[]>(
    `*[_type == "location" && type == "suburb" && _id in $ids] | order(title asc) {
      "id": _id,
      "slug": slug.current,
      "title": title,
      "type": type,
      "parentSlug": parent->slug.current,
      "parentTitle": parent->title,
    }`,
    { ids },
  );
}

/**
 * Pairs with at least one matching venue — used by sitemap.
 * Includes suburb *and* parent/city slugs so city landings the intent
 * pages already serve (e.g. /play/golf/johannesburg) are not dropped.
 */
export async function listIndexedIntentPairs(intent: IntentKind): Promise<
  {
    activitySlug: string;
    locationSlug: string;
    updatedAt: string | null;
  }[]
> {
  const field = intent === "watch" ? "broadcasts" : "sports";

  const rows = await sanityClient.fetch<
    {
      activitySlugs: (string | null)[] | null;
      locationSlug: string | null;
      parentSlug: string | null;
      suburbSlug: string | null;
      citySlug: string | null;
      updatedAt: string | null;
    }[]
  >(
    `*[_type == "venue" && count(${field}) > 0] {
      "updatedAt": _updatedAt,
      "locationSlug": coalesce(
        location->slug.current,
        address.suburb->slug.current,
        address.city->slug.current
      ),
      "parentSlug": location->parent->slug.current,
      "suburbSlug": address.suburb->slug.current,
      "citySlug": address.city->slug.current,
      "activitySlugs": ${field}[]->slug.current
    }`,
  );

  const series =
    intent === "watch"
      ? await sanityClient.fetch<{ slug: string; sportSlug: string | null }[]>(
          `*[_type == "series" && defined(slug.current)] {
            "slug": slug.current,
            "sportSlug": sport->slug.current,
          }`,
        )
      : [];

  return collectIndexedIntentPairs(intent, rows ?? [], series ?? []);
}
