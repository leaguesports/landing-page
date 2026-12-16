import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { CITY_DIRECTORY } from "@/data/cities";
import {
  resolveVenuesLanding,
  venuesLandingMetadata,
} from "@/lib/search/venueSearch";
import { intentOrDirectoryHref } from "@/lib/intent/paths";
import { resolveRecommendedCity } from "@/lib/venues/hub";
import { FinderLanding } from "./_components/FinderLanding";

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

  // Sitemap (Dec 2026): /venues is no longer a section of its own. Browsing
  // lands on the Watch or Play hub, or their city page. Name searches stay.
  if (landing.kind === "directory") {
    permanentRedirect(intentOrDirectoryHref({ intent: finderIntent, location: citySlug }));
  }

  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <FinderLanding
        intent={finderIntent}
        citySlug={citySlug}
        cityLabel={filters.locationLabel ?? cityDisplayName(citySlug)}
      />
    </div>
  );
}
