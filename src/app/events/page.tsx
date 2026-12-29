import {
  CatalogEventList,
  FeaturedCatalogEvent,
} from "@/components/events/CatalogEventList";
import { EventsCityFilter } from "@/components/events/EventsCityFilter";
import { EventsLaneFilter } from "@/components/events/EventsLaneFilter";
import { EventsSportFilter } from "@/components/events/EventsSportFilter";
import { ComingUpRow, FeaturedMatch } from "@/components/home/HomeLanding";
import { listCatalogEvents } from "@/lib/attend-events/catalog";
import {
  buildEventsItemListJsonLd,
  eventsHubKeywords,
} from "@/lib/events/hub-seo";
import {
  eventLaneCopy,
  isCatalogLane,
  laneSportChips,
  parseEventsListSport,
  resolveEventLane,
} from "@/lib/events/lanes";
import {
  eventsListCopy,
  eventsListHref,
  eventsSportChips,
  eventsSportName,
  filterFixturesBySport,
  groupFixturesByDate,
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
  kind?: string | string[];
};

function readListParams(params: EventsSearchParams) {
  const sport = parseEventsListSport(params.sport);
  const city = parseEventsCityParam(params.city);
  const lane = resolveEventLane({ kind: params.kind });
  return { sport, city, lane };
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<EventsSearchParams>;
}): Promise<Metadata> {
  const params = await searchParams;
  const { sport, city, lane } = readListParams(params);
  if (isCatalogLane(lane)) {
    const copy = eventLaneCopy({
      lane,
      sport,
      cityLabel: eventsCityLabel(city),
    });
    return { title: copy.title, description: copy.description };
  }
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
  const { sport, city, lane } = readListParams(params);
  const cityName = eventsCityLabel(city);
  const catalogLane = isCatalogLane(lane);

  if (catalogLane) {
    const copy = eventLaneCopy({ lane, sport, cityLabel: cityName });
    const events = listCatalogEvents({ lane, sport, city });
    const chips = laneSportChips({
      lane,
      sport,
      city,
      hrefFor: (nextSport) =>
        eventsListHref({ kind: lane, sport: nextSport, city }),
    });

    return (
      <div className="min-h-screen bg-white text-zinc-950">
        <section className="relative overflow-hidden border-b border-zinc-100 bg-white px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <KitBackdrop />
          <div className="relative mx-auto max-w-7xl">
            <p className="kit-pill mb-4">What&apos;s on</p>
            <h1 className="font-display kit text-5xl text-zinc-950 sm:text-6xl">
              {copy.heading}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
              {copy.sub}
            </p>
            <div className="mt-6 space-y-3">
              <EventsLaneFilter lane={lane} sport={sport} city={city} />
              <EventsSportFilter chips={chips} />
              <EventsCityFilter city={city} sport={sport} kind={lane} />
            </div>
          </div>
        </section>

        <section className="px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {events.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-5 py-10 text-center">
                <p className="text-sm leading-relaxed text-zinc-600">
                  {lane === "enter"
                    ? "No upcoming events to enter match this filter yet."
                    : "No upcoming events to attend match this filter yet."}
                </p>
                <Link
                  href={eventsListHref({ kind: lane })}
                  className="mt-5 inline-flex min-h-10 items-center justify-center text-sm font-medium text-sky-800 hover:text-zinc-950"
                >
                  {lane === "enter" ? "All events to enter" : "All events to attend"}
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                <FeaturedCatalogEvent event={events[0]!} />
                {events.length > 1 ? (
                  <CatalogEventList events={events.slice(1)} />
                ) : null}
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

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
  const nearby = listCatalogEvents({ now }).slice(0, 3);

  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="relative overflow-hidden border-b border-zinc-100 bg-white px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <KitBackdrop />
        <div className="relative mx-auto max-w-7xl">
          <p className="kit-pill mb-4">What&apos;s on</p>
          <h1 className="font-display kit text-5xl text-zinc-950 sm:text-6xl">
            {copy.heading}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
            {copy.sub}
          </p>

          <div className="mt-6 space-y-3">
            <EventsLaneFilter lane="broadcasts" sport={sport} city={city} />
            <EventsSportFilter chips={chips} />
            <EventsCityFilter city={city} sport={sport} kind="broadcasts" />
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
              {sport &&
              listCatalogEvents({ lane: "attend", sport, city }).length > 0 ? (
                <Link
                  href={eventsListHref({ kind: "attend", sport, city })}
                  className="mt-3 inline-flex min-h-10 items-center justify-center text-sm font-medium text-sky-800 hover:text-zinc-950"
                >
                  See {eventsSportName(sport)?.toLowerCase() ?? sport} events to attend
                </Link>
              ) : null}
              {sport &&
              listCatalogEvents({ lane: "enter", sport, city }).length > 0 ? (
                <Link
                  href={eventsListHref({ kind: "enter", sport, city })}
                  className="mt-3 inline-flex min-h-10 items-center justify-center text-sm font-medium text-sky-800 hover:text-zinc-950"
                >
                  See events to enter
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

        {nearby.length > 0 && !sport && !city ? (
          <div className="mx-auto mt-12 max-w-7xl border-t border-zinc-100 pt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl text-zinc-950">
                  Go or enter
                </h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-zinc-600">
                  Spectator days and races you can enter, separate from the
                  broadcast list.
                </p>
              </div>
              <div className="flex gap-4 text-sm font-black uppercase italic">
                <Link
                  href={eventsListHref({ kind: "attend" })}
                  className="underline decoration-4 underline-offset-4"
                  style={{ textDecorationColor: "var(--color-brand)" }}
                >
                  Attend
                </Link>
                <Link
                  href={eventsListHref({ kind: "enter" })}
                  className="underline decoration-4 underline-offset-4"
                  style={{ textDecorationColor: "var(--color-brand)" }}
                >
                  Enter
                </Link>
              </div>
            </div>
            <div className="mt-2">
              <CatalogEventList events={nearby} />
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
