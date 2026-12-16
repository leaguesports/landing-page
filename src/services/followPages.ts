/** Data for /sports/:sport and /series/:series. Every read soft-fails to empty. */
import {
  listLocationsForActivity,
  resolveActivityFromCms,
  type IntentLocation,
} from "@/lib/intent/data";
import { intentPath } from "@/lib/intent/paths";
import {
  buildSeriesSummaries,
  cleanStandings,
  isFollowSport,
  isSeriesSlug,
  seriesShortName,
  toTicket,
  type ResultRowModel,
  type SeriesSummary,
  type StandingRow,
  type Ticket,
} from "@/lib/follow/follow-pages";
import { EVENT_KICKOFF_GROQ } from "@/lib/sports/events-feed";
import { fixtureWatchHref } from "@/lib/sports/events-path";
import { safeSanityImageUrl } from "@/lib/sanity-image";
import { sanityClient } from "@/sanity/client";
import { getUpcomingFixtures, type UpcomingFixture } from "@/services/events";
import { cache } from "react";

export type FollowGuide = {
  id: string;
  title: string;
  href: string;
  imageUrl: string | null;
};

export type WatchCity = {
  slug: string;
  title: string;
  href: string;
  suburbs: string[];
};

async function safe<T>(
  label: string,
  run: () => Promise<T>,
  fallback: T,
): Promise<T> {
  try {
    return await run();
  } catch (error) {
    console.error(`[follow-pages] ${label} failed`, error);
    return fallback;
  }
}

const upcoming = cache(() =>
  safe(
    "upcoming fixtures",
    () => getUpcomingFixtures({ limit: 200 }),
    [] as UpcomingFixture[],
  ),
);

function fixtureTicket(fixture: UpcomingFixture): Ticket {
  return toTicket({
    key: fixture.slug,
    href: fixtureWatchHref(fixture),
    title: fixture.title,
    startsAt: fixture.startsAt,
    teams: fixture.teams,
    competition: fixture.competition,
    venues: fixture.venues,
    where: fixture.hostVenue?.name ?? null,
  });
}

/** Cities (with suburbs) that have bars showing this sport or series, biggest first. */
async function watchCities(
  activitySlug: string,
): Promise<{ href: string; cities: WatchCity[] }> {
  const activity = await safe(
    "watch activity",
    () => resolveActivityFromCms(activitySlug, "watch"),
    null,
  );
  if (!activity) return { href: "/watch", cities: [] };
  const locations = await safe(
    "watch locations",
    () => listLocationsForActivity("watch", activity),
    [] as IntentLocation[],
  );
  const groups = new Map<string, WatchCity>();
  for (const location of locations) {
    const slug = location.parentSlug?.trim() || location.slug;
    const title = location.parentTitle?.trim() || location.title;
    const group = groups.get(slug) ?? {
      slug,
      title,
      href: intentPath("watch", activity.slug, slug),
      suburbs: [],
    };
    if (location.parentSlug) group.suburbs.push(location.title);
    groups.set(slug, group);
  }
  return {
    href: intentPath("watch", activity.slug),
    cities: [...groups.values()].sort(
      (a, b) =>
        b.suburbs.length - a.suburbs.length || a.title.localeCompare(b.title),
    ),
  };
}

async function guidesMatching(term: string): Promise<FollowGuide[]> {
  const rows = await safe(
    "guides",
    () =>
      sanityClient.fetch<
        { _id: string; title: string; slug: string; mainImage?: unknown }[]
      >(
        `*[_type == "guide" && defined(slug.current) && (title match $term || slug.current match $term)]
          | order(_updatedAt desc)[0...3]{ _id, title, "slug": slug.current, mainImage }`,
        { term: `*${term}*` },
      ),
    [],
  );
  return rows.map((row) => ({
    id: row._id,
    title: row.title.replace(/ \| LeagueSports$/, ""),
    href: `/guides/${row.slug}`,
    imageUrl: safeSanityImageUrl(row.mainImage) ?? null,
  }));
}

const RESULT_PROJECTION = `
  "slug": slug.current,
  title,
  competition,
  "startsAt": ${EVENT_KICKOFF_GROQ},
  homeScore,
  awayScore,
  "teams": select(
    defined(homeTeam) && defined(awayTeam) => [homeTeam->{ name }, awayTeam->{ name }],
    null
  ),
  stadium`;

type ResultDoc = {
  slug: string | null;
  title: string | null;
  competition?: string | null;
  startsAt: string | null;
  homeScore?: number | null;
  awayScore?: number | null;
  teams?: UpcomingFixture["teams"];
  stadium?: string | null;
};

function resultRow(doc: ResultDoc): ResultRowModel | null {
  if (!doc.slug || !doc.title) return null;
  return {
    ...toTicket({
      key: doc.slug,
      href: `/events/${doc.slug}`,
      title: doc.title,
      startsAt: doc.startsAt,
      teams: doc.teams,
      competition: doc.competition ?? null,
      where: doc.stadium ?? null,
    }),
    homeScore: typeof doc.homeScore === "number" ? doc.homeScore : null,
    awayScore: typeof doc.awayScore === "number" ? doc.awayScore : null,
  };
}

/** Past games, newest first. `filter` is a GROQ condition on the event. */
async function recentResults(
  filter: string,
  params: Record<string, string>,
): Promise<ResultRowModel[]> {
  const rows = await safe(
    "results",
    () =>
      sanityClient.fetch<ResultDoc[]>(
        `*[_type == "event" && ${filter} && ${EVENT_KICKOFF_GROQ} < now()]
          | order(${EVENT_KICKOFF_GROQ} desc)[0...6]{ ${RESULT_PROJECTION} }`,
        params,
      ),
    [],
  );
  return rows
    .map(resultRow)
    .filter((row): row is ResultRowModel => row !== null);
}

export type SportPageData = {
  slug: string;
  name: string;
  imageUrl: string | null;
  fixtures: Ticket[];
  series: SeriesSummary[];
  /** series slug for each fixture key, for the filter chips. */
  fixtureSeries: Record<string, string | null>;
  results: ResultRowModel[];
  watchHref: string;
  cities: WatchCity[];
  guides: FollowGuide[];
};

export const getSportPage = cache(
  async (slug: string): Promise<SportPageData | null> => {
    if (!isFollowSport(slug)) return null;
    const now = new Date();

    const [sport, seriesDocs, seriesEvents, fixtures, results, watch, guides] =
      await Promise.all([
        safe(
          "sport",
          () =>
            sanityClient.fetch<{ name: string; image?: unknown } | null>(
              `*[_type == "sport" && slug.current == $slug][0]{ name, image }`,
              { slug },
            ),
          null,
        ),
        safe(
          "series docs",
          () =>
            sanityClient.fetch<
              { slug: string; name: string; shortName?: string | null }[]
            >(
              `*[_type == "series" && sport->slug.current == $slug]{ "slug": slug.current, name, shortName }`,
              { slug },
            ),
          [],
        ),
        safe(
          "series events",
          () =>
            sanityClient.fetch<
              {
                series: string | null;
                competition: string | null;
                startsAt: string | null;
              }[]
            >(
              `*[_type == "event" && sport == $slug && defined(series)]{ series, competition, "startsAt": ${EVENT_KICKOFF_GROQ} }`,
              { slug },
            ),
          [],
        ),
        upcoming(),
        recentResults("sport == $slug", { slug }),
        watchCities(slug),
        guidesMatching(slug),
      ]);

    const name = sport?.name?.trim() || slug[0].toUpperCase() + slug.slice(1);
    const mine = fixtures.filter((fixture) => fixture.sportSlug === slug);
    const fixtureSeries: Record<string, string | null> = {};
    for (const fixture of mine) {
      fixtureSeries[fixture.slug] = isSeriesSlug(fixture.series)
        ? fixture.series
        : null;
    }

    return {
      slug,
      name,
      imageUrl: safeSanityImageUrl(sport?.image) ?? null,
      fixtures: mine.slice(0, 12).map(fixtureTicket),
      series: buildSeriesSummaries(seriesDocs, seriesEvents, now),
      fixtureSeries,
      results,
      watchHref: watch.href,
      cities: watch.cities,
      guides,
    };
  },
);

export type SeriesPageData = {
  slug: string;
  name: string;
  shortName: string | null;
  season: string | null;
  description: string | null;
  sport: { slug: string; name: string } | null;
  fixtures: Ticket[];
  results: ResultRowModel[];
  teams: string[];
  standings: StandingRow[];
  watchHref: string;
  cities: WatchCity[];
  guides: FollowGuide[];
};

type SeriesDoc = {
  name: string | null;
  shortName?: string | null;
  season?: string | null;
  description?: string | null;
  sportSlug?: string | null;
  sportName?: string | null;
  standings?:
    | {
        team?: string | null;
        colour?: string | null;
        played?: number | null;
        won?: number | null;
        points?: number | null;
      }[]
    | null;
};

export const getSeriesPage = cache(
  async (slug: string): Promise<SeriesPageData | null> => {
    if (!isSeriesSlug(slug)) return null;

    const [doc, eventMeta] = await Promise.all([
      safe(
        "series doc",
        () =>
          sanityClient.fetch<SeriesDoc | null>(
            `*[_type == "series" && slug.current == $slug][0]{
            name, shortName, season, description,
            "sportSlug": sport->slug.current, "sportName": sport->name,
            "standings": standings[]{ "team": team->name, "colour": team->primaryColour, played, won, points }
          }`,
            { slug },
          ),
        null,
      ),
      safe(
        "series events",
        () =>
          sanityClient.fetch<
            {
              competition: string | null;
              sport: string | null;
              teams: (string | null)[] | null;
            }[]
          >(
            `*[_type == "event" && series == $slug]{ competition, sport, "teams": [homeTeam->name, awayTeam->name] }`,
            { slug },
          ),
        [],
      ),
    ]);

    if (!doc && eventMeta.length === 0) return null;

    const labelCounts = new Map<string, number>();
    const teams = new Set<string>();
    let sportSlug = doc?.sportSlug ?? null;
    for (const event of eventMeta) {
      const label = event.competition?.trim();
      if (label) labelCounts.set(label, (labelCounts.get(label) ?? 0) + 1);
      for (const team of event.teams ?? [])
        if (team?.trim()) teams.add(team.trim());
      sportSlug ??= event.sport ?? null;
    }
    const topLabel = [...labelCounts.entries()].sort(
      (a, b) => b[1] - a[1],
    )[0]?.[0];
    const name = doc?.name?.trim() || topLabel || slug;

    const [fixtures, results, seriesWatch, guides] = await Promise.all([
      upcoming(),
      recentResults("series == $slug", { slug }),
      watchCities(slug),
      guidesMatching(sportSlug ?? seriesShortName(name, doc?.shortName)),
    ]);
    // A series without its own Watch page falls back to the sport's.
    const watch =
      seriesWatch.cities.length === 0 && sportSlug
        ? await watchCities(sportSlug)
        : seriesWatch;

    return {
      slug,
      name,
      shortName: seriesShortName(name, doc?.shortName),
      season: doc?.season?.trim() || null,
      description: doc?.description?.trim() || null,
      sport: sportSlug
        ? {
            slug: sportSlug,
            name:
              doc?.sportName?.trim() ||
              sportSlug[0].toUpperCase() + sportSlug.slice(1),
          }
        : null,
      fixtures: fixtures
        .filter((fixture) => fixture.series === slug)
        .slice(0, 12)
        .map(fixtureTicket),
      results,
      teams: [...teams].sort((a, b) => a.localeCompare(b)),
      standings: cleanStandings(doc?.standings ?? []),
      watchHref: watch.href,
      cities: watch.cities,
      guides,
    };
  },
);
