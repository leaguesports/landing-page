import { EventsCityFilter } from "@/components/events/EventsCityFilter";
import { EventsSportFilter } from "@/components/events/EventsSportFilter";
import { ComingUpRow, FeaturedMatch } from "@/components/home/HomeLanding";
import {
  buildEventsItemListJsonLd,
  eventsHubKeywords,
} from "@/lib/events/hub-seo";
import {
  eventsListCopy,
  eventsListHref,
  eventsSportChips,
  eventsSportName,
  filterFixturesBySport,
  groupFixturesByDate,
  parseEventsSportParam,
} from "@/lib/events/scope";
import { getSiteBaseUrl } from "@/lib/site-url";
import {
  eventsCityLabel,
  filterFixturesByCity,
  parseEventsCityParam,
} from "@/lib/sports/events-city";
import { selectFeaturedFixture } from "@/lib/sports/events-feed";
import { getUpcomingFixtures } from "@/services/events";
import type { Metadata } from "next";
import Link from "next/link";
import { KitBackdrop } from "@/components/decor/KitBackdrop";

export const revalidate = 300;

type EventsSearchParams = {
  city?: string | string[];
  sport?: string | string[];
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<EventsSearchParams>;
}): Promise<Metadata> {
  const params = await searchParams;
  const sport = parseEventsSportParam(params.sport);
  const city = parseEventsCityParam(params.city);
  const copy = eventsListCopy({ sport, city });
  return {
    title: copy.title,
    description: copy.description,
    keywords: eventsHubKeywords({
      sportName: eventsSportName(sport),
      cityName: eventsCityLabel(city),
    }),
  };
}

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<EventsSearchParams>;
}) {
  const params = await searchParams;
  const sport = parseEventsSportParam(params.sport);
  const city = parseEventsCityParam(params.city);
  const cityName = eventsCityLabel(city);
  const copy = eventsListCopy({ sport, city });
  const chips = eventsSportChips({ sport, city });
  const allFixtures = await getUpcomingFixtures({ limit: 24 });
  const fixtures = filterFixturesByCity(
    filterFixturesBySport(allFixtures, sport),
    city,
  );
  const featured = selectFeaturedFixture(fixtures);
  const list = featured
    ? fixtures.filter((item) => item.slug !== featured.slug)
    : fixtures;
  const now = new Date();
  const groups = groupFixturesByDate(list, now);
  const jsonLd = buildEventsItemListJsonLd({
    name: copy.heading,
    siteUrl: getSiteBaseUrl(),
    fixtures,
  });

  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="relative overflow-hidden border-b border-zinc-100 bg-white px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <KitBackdrop />
        <div className="relative mx-auto max-w-7xl">
          <p className="kit-pill mb-4">
            What&apos;s on
          </p>
          <h1 className="font-display kit text-5xl text-zinc-950 sm:text-6xl">
            {copy.heading}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
            {copy.sub}
          </p>

          <div className="mt-6 space-y-3">
            <EventsSportFilter chips={chips} />
            <EventsCityFilter city={city} sport={sport} />
          </div>
        </div>
      </section>

      <section className="px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div
          className={`mx-auto max-w-7xl ${featured ? "lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start lg:gap-10" : ""}`}
        >
          {featured ? (
            <div className="mb-8 flex lg:sticky lg:top-24 lg:mb-0">
              <FeaturedMatch fixture={featured} />
            </div>
          ) : null}

          {fixtures.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-5 py-10 text-center">
              <p className="text-sm leading-relaxed text-zinc-600">
                {sport && cityName
                  ? `No upcoming ${copy.heading.toLowerCase()} listed for ${cityName} yet.`
                  : sport
                    ? `No upcoming ${copy.heading.toLowerCase()} listed yet.`
                    : cityName
                      ? `No upcoming fixtures listed for ${cityName} yet.`
                      : "No upcoming fixtures listed yet."}
              </p>
              {sport || city ? (
                <Link
                  href={sport ? eventsListHref({ sport }) : eventsListHref()}
                  className="mt-5 inline-flex min-h-10 items-center justify-center text-sm font-medium text-sky-800 hover:text-zinc-950"
                >
                  {city && sport ? "All cities" : "All events"}
                </Link>
              ) : null}
            </div>
          ) : list.length === 0 ? null : (
            <div className="space-y-8">
              {groups.map((group) => (
                <div key={group.id}>
                  <h2 className="font-display text-2xl text-zinc-950">
                    {group.label}
                  </h2>
                  <ul className="mt-2">
                    {group.fixtures.map((item) => (
                      <ComingUpRow key={item.slug} fixture={item} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
