import Link from "next/link";
import type { Metadata } from "next";
import { VenueDirectoryCard } from "@/app/venues/_components/VenueDirectoryCard";
import { IntentNav } from "@/components/intent/IntentNav";
import {
  getPlayVenuesInLocation,
  type IntentLocation,
} from "@/lib/intent/data";
import { intentPath } from "@/lib/intent/paths";
import { dedupeVenuesBySlug } from "@/lib/venues/hub";
import type { VenueDetail } from "@/services/venues";
import { KitBackdrop } from "@/components/decor/KitBackdrop";

/** Show this many before asking people to pick a sport. */
const PLAY_CITY_LIMIT = 48;

function playCitySports(
  venues: VenueDetail[],
): { slug: string; name: string; count: number }[] {
  const counts = new Map<
    string,
    { slug: string; name: string; count: number }
  >();
  for (const venue of venues) {
    for (const sport of venue.sports) {
      const slug = sport.slug?.trim();
      if (!slug) continue;
      const row = counts.get(slug) ?? {
        slug,
        name: sport.name || slug,
        count: 0,
      };
      row.count += 1;
      counts.set(slug, row);
    }
  }
  return [...counts.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
}

export function playCityHeading(cityTitle: string): string {
  return `Places to play in ${cityTitle}`;
}

export async function playCityMetadata(
  location: IntentLocation,
): Promise<Metadata> {
  const venues = dedupeVenuesBySlug(
    await getPlayVenuesInLocation(location.slug),
  );
  const title = playCityHeading(location.title);
  const description = `${venues.length} courts, clubs, ranges and tracks in ${location.title}. Pick a sport to see every venue.`;
  const canonical = intentPath("play", location.slug);
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      locale: "en_ZA",
    },
    robots: { index: venues.length > 0, follow: true },
  };
}

/** `/play/{city}`: every place to play in a city, mirroring `/watch/{city}`. */
export async function PlayCityPage({ location }: { location: IntentLocation }) {
  const venues = dedupeVenuesBySlug(
    await getPlayVenuesInLocation(location.slug),
  );
  const sports = playCitySports(venues);
  const shown = venues.slice(0, PLAY_CITY_LIMIT);

  return (
    <div className="min-h-screen bg-white pb-24 text-zinc-950">
      <IntentNav intent="play" locationTitle={location.title} />
      <header className="relative overflow-hidden border-b border-zinc-100 bg-white px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <KitBackdrop />
        <div className="relative mx-auto max-w-7xl">
          <p className="kit-pill mb-4">
            Play · {location.title}
          </p>
          <h1 className="font-display kit max-w-4xl text-5xl text-zinc-950 sm:text-6xl lg:text-7xl">
            {playCityHeading(location.title)}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600">
            {venues.length} {venues.length === 1 ? "venue" : "venues"} listed.
            Pick a sport to see courts, clubs and tracks for it.
          </p>
          {sports.length > 0 ? (
            <ul
              className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
              aria-label="Sports"
            >
              {sports.map((sport) => (
                <li key={sport.slug} className="shrink-0">
                  <Link
                    href={intentPath("play", sport.slug, location.slug)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-950"
                  >
                    {sport.name}
                    <span className="text-xs text-zinc-500">{sport.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </header>

      <section className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display kit text-4xl text-zinc-950 sm:text-5xl">
              Venues in {location.title}
            </h2>
            {venues.length > shown.length ? (
              <p className="text-sm text-zinc-600">
                Showing {shown.length} of {venues.length}. Pick a sport above to
                see the rest.
              </p>
            ) : null}
          </div>
          {shown.length > 0 ? (
            <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:gap-y-8 md:grid-cols-2 lg:grid-cols-3">
              {shown.map((venue) => (
                <VenueDirectoryCard
                  key={venue._id}
                  venue={venue}
                  intent="play"
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-zinc-200 bg-white px-6 py-12 text-center text-sm text-zinc-600">
              No places to play listed in {location.title} yet.{" "}
              <Link
                href={intentPath("play")}
                className="font-medium text-emerald-800 hover:text-zinc-950"
              >
                Try another city
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
