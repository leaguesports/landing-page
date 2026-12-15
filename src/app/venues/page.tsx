import type { Metadata } from "next";
import { Suspense } from "react";
import { permanentRedirect } from "next/navigation";
import { CITY_DIRECTORY } from "@/data/cities";
import {
  resolveVenuesLanding,
  venuesLandingMetadata,
} from "@/lib/search/venueSearch";
import {
  VENUE_HUB_FIXTURE_FETCH_LIMIT,
  buildOnNowCards,
  filterHubEventTiles,
  resolveRecommendedCity,
  venueFinderCities,
  venueFinderSports,
  venueHubDirectoryLinks,
} from "@/lib/venues/hub";
import { getUpcomingFixtures } from "@/services/events";
import { getRecommendedVenues } from "@/services/venueHub";
import { VenueHubFavouritesSlot } from "./_components/VenueHubFavouritesSlot";
import {
  VenueFinderHero,
  VenueHubDirectories,
  VenueHubEventTiles,
  VenueHubOnNow,
  VenueHubRecommended,
} from "./_components/VenueHubSections";

type VenuesSearchParams = {
  intent?: string | string[];
  sport?: string | string[];
  location?: string | string[];
  q?: string | string[];
};

function cityDisplayName(slug: string | null): string | null {
  if (!slug) return null;
  const city = CITY_DIRECTORY.find((item) => item.slug === slug);
  if (city) return city.name;
  for (const item of CITY_DIRECTORY) {
    const suburb = item.suburbs.find((row) => row.slug === slug);
    if (suburb) return suburb.name;
  }
  return slug.replace(/-/g, " ");
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<VenuesSearchParams>;
}): Promise<Metadata> {
  const landing = resolveVenuesLanding(await searchParams);
  if (landing.redirectTo) permanentRedirect(landing.redirectTo);
  const seo = venuesLandingMetadata(landing);
  return {
    title: seo.title,
    description: seo.description,
    ...(seo.canonical
      ? {
          alternates: { canonical: seo.canonical },
          robots: { index: false },
        }
      : {}),
  };
}

export default async function VenuesPage({
  searchParams,
}: {
  searchParams: Promise<VenuesSearchParams>;
}) {
  const landing = resolveVenuesLanding(await searchParams);
  if (landing.redirectTo) permanentRedirect(landing.redirectTo);

  const filters = landing.filters;
  const citySlug = resolveRecommendedCity({
    locationSlug: filters.locationSlug,
    citySlug: filters.citySlug,
  });

  const finderIntent = filters.intent === "watch" ? "watch" : "play";
  const directories = venueHubDirectoryLinks();
  const recommended = await getRecommendedVenues({
    locationSlug: citySlug,
    limit: 12,
  });

  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <VenueFinderHero
        intent={finderIntent}
        sports={venueFinderSports(finderIntent)}
        cities={venueFinderCities(finderIntent)}
        activeCity={citySlug}
      />

      {/* <VenueHubOnNow cards={onNow} /> */}
      {/* <VenueHubEventTiles fixtures={eventTiles} sportSlug={filters.sportSlug} /> */}
      <VenueHubRecommended
        venues={recommended}
        cityLabel={filters.locationLabel ?? cityDisplayName(citySlug)}
      />
      <Suspense fallback={null}>
        <VenueHubFavouritesSlot />
      </Suspense>
      <VenueHubDirectories links={directories} />
    </div>
  );
}
