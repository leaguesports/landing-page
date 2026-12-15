import { Suspense } from "react";
import { listWatchActivities } from "@/lib/intent/data";
import { intentPath } from "@/lib/intent/paths";
import {
  venueFinderCities,
  venueFinderSports,
  venueHubDirectoryLinks,
} from "@/lib/venues/hub";
import { getRecommendedVenues } from "@/services/venueHub";
import type { VenueDetail } from "@/services/venues";
import { VenueHubFavouritesSlot } from "./VenueHubFavouritesSlot";
import {
  VenueFinderHero,
  VenueHubDirectories,
  VenueHubRecommended,
} from "./VenueHubSections";

const RECOMMENDED_LIMIT = 12;

function fitsIntent(venue: VenueDetail, intent: "watch" | "play"): boolean {
  return intent === "watch"
    ? venue.broadcasts.length > 0 || Boolean(venue.has_big_screens)
    : venue.sports.length > 0;
}

/**
 * The one landing for both Watch (/watch) and Play (/venues?intent=play):
 * finder hero, recommended venues for that intent, favourites, directories.
 */
export async function FinderLanding({
  intent,
  citySlug = null,
  cityLabel = null,
}: {
  intent: "watch" | "play";
  citySlug?: string | null;
  cityLabel?: string | null;
}) {
  const [pool, watchChoices] = await Promise.all([
    getRecommendedVenues({ locationSlug: citySlug, limit: 60 }),
    intent === "watch" ? listWatchActivities() : Promise.resolve([]),
  ]);
  const recommended = pool
    .filter((venue) => fitsIntent(venue, intent))
    .slice(0, RECOMMENDED_LIMIT);

  const watchSports = watchChoices.filter((item) => item.kind === "sport");
  const sports =
    intent === "watch" && watchSports.length > 0
      ? watchSports.map((item) => ({
          slug: item.slug,
          label: item.name,
          href: intentPath("watch", item.slug),
        }))
      : venueFinderSports(intent);
  const series = watchChoices
    .filter((item) => item.kind === "series")
    .map((item) => ({
      slug: item.slug,
      label: item.name,
      href: intentPath("watch", item.slug),
    }));

  return (
    <>
      <VenueFinderHero
        intent={intent}
        sports={sports}
        series={series}
        cities={venueFinderCities(intent)}
        activeCity={citySlug}
      />
      <VenueHubRecommended
        venues={recommended}
        cityLabel={cityLabel}
        intent={intent}
      />
      <Suspense fallback={null}>
        <VenueHubFavouritesSlot />
      </Suspense>
      <VenueHubDirectories links={venueHubDirectoryLinks()} />
    </>
  );
}
