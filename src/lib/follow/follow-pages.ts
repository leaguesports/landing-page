/**
 * Sport (/sports/:sport) and series (/series/:series) pages: pure helpers.
 * A "series" is a competition such as the URC. Events point at one with the
 * string `event.series`, which matches a `series` document's slug when there is one.
 */
import {
  buildWatchFixtureFace,
  formatWatchFixtureDateStamp,
  watchFixtureFill,
} from "../intent/watch-fixture-card.ts";
import { WATCH_SPORT_ORDER } from "../intent/watch-hub.ts";
import type { UpcomingFixture } from "../sports/events-feed.ts";

/** Sports that get a /sports page: the ones people watch. */
export const FOLLOW_SPORTS = WATCH_SPORT_ORDER;
export type FollowSport = (typeof FOLLOW_SPORTS)[number];

export function isFollowSport(slug: string): slug is FollowSport {
  return (FOLLOW_SPORTS as readonly string[]).includes(slug);
}

export function sportPagePath(slug: string): string {
  return `/sports/${slug}`;
}

export function seriesPagePath(slug: string): string {
  return `/series/${slug}`;
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * A series value that can have its own page. Generic values such as "rugby"
 * (used on Springbok tests) are a sport, not a competition.
 */
export function isSeriesSlug(value: unknown): value is string {
  if (typeof value !== "string" || !SLUG.test(value)) return false;
  return !isFollowSport(value);
}

export type SeriesSummary = {
  slug: string;
  name: string;
  shortName: string | null;
  upcoming: number;
  nextStartsAt: string | null;
};

export type SeriesDocRow = {
  slug?: string | null;
  name?: string | null;
  shortName?: string | null;
};

export type SeriesEventRow = {
  series?: string | null;
  competition?: string | null;
  startsAt?: string | null;
};

/**
 * Competitions for a sport: CMS series docs plus any series value its events
 * use. Names come from the doc, else the most used `competition` label.
 * Ordered by soonest upcoming fixture, then by name.
 */
export function buildSeriesSummaries(
  docs: readonly SeriesDocRow[],
  events: readonly SeriesEventRow[],
  now: Date,
): SeriesSummary[] {
  const bySlug = new Map<
    string,
    SeriesSummary & { labels: Map<string, number> }
  >();
  const ensure = (slug: string) => {
    let row = bySlug.get(slug);
    if (!row) {
      row = {
        slug,
        name: "",
        shortName: null,
        upcoming: 0,
        nextStartsAt: null,
        labels: new Map(),
      };
      bySlug.set(slug, row);
    }
    return row;
  };

  for (const doc of docs) {
    if (!isSeriesSlug(doc.slug)) continue;
    const row = ensure(doc.slug);
    row.name = doc.name?.trim() || "";
    row.shortName = doc.shortName?.trim() || null;
  }

  const nowMs = now.getTime();
  for (const event of events) {
    if (!isSeriesSlug(event.series)) continue;
    const row = ensure(event.series);
    const label = event.competition?.trim();
    if (label) row.labels.set(label, (row.labels.get(label) ?? 0) + 1);
    const at = event.startsAt ? Date.parse(event.startsAt) : NaN;
    if (Number.isFinite(at) && at >= nowMs) {
      row.upcoming += 1;
      if (!row.nextStartsAt || at < Date.parse(row.nextStartsAt)) {
        row.nextStartsAt = event.startsAt ?? null;
      }
    }
  }

  return [...bySlug.values()]
    .map(({ labels, ...row }) => ({
      ...row,
      name: row.name || topLabel(labels) || titleFromSlug(row.slug),
    }))
    .sort((a, b) => {
      if (a.nextStartsAt && b.nextStartsAt) {
        return Date.parse(a.nextStartsAt) - Date.parse(b.nextStartsAt);
      }
      if (a.nextStartsAt) return -1;
      if (b.nextStartsAt) return 1;
      return a.name.localeCompare(b.name);
    });
}

function topLabel(labels: Map<string, number>): string | null {
  let best: string | null = null;
  let count = 0;
  for (const [label, n] of labels) {
    if (n > count) {
      best = label;
      count = n;
    }
  }
  return best;
}

export function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
    .join(" ");
}

/** Two-digit jersey number for a tile: 1 → "01". */
export function jerseyNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}

export type TicketSide = { name: string; short: string; colour: string };

export type Ticket = {
  key: string;
  href: string;
  competition: string | null;
  day: string;
  date: string;
  time: string;
  where: string | null;
  home: TicketSide;
  away: TicketSide | null;
  title: string;
  bars: number;
};

const FALLBACK_COLOURS = ["#0f3d24", "#070a08"] as const;

function shortCode(name: string): string {
  const letters = name.replace(/[^A-Za-z]/g, "");
  return (letters.slice(0, 3) || "TBC").toUpperCase();
}

/** "FRI 15 JAN" → { day: "Fri", date: "15 Jan" } */
export function splitDateStamp(startsAt: string | null | undefined): {
  day: string;
  date: string;
} {
  const stamp = startsAt ? formatWatchFixtureDateStamp(startsAt) : null;
  if (!stamp) return { day: "", date: "TBC" };
  const [day = "", ...rest] = stamp
    .toLowerCase()
    .replace(/\b[a-z]/g, (l) => l.toUpperCase())
    .split(" ");
  return { day, date: rest.join(" ") };
}

export type TicketInput = Pick<
  UpcomingFixture,
  "title" | "startsAt" | "teams" | "competition"
> & {
  key: string;
  href: string;
  venues?: UpcomingFixture["venues"];
  where?: string | null;
};

/** Turn a fixture into a match-ticket row: two sides, colours, date and kickoff. */
export function toTicket(input: TicketInput): Ticket {
  const venues = input.venues ?? [];
  const venueNames: Record<string, string> = {};
  for (const venue of venues) venueNames[venue.slug] = venue.name;
  const face = buildWatchFixtureFace({
    title: input.title,
    startsAt: input.startsAt ?? "",
    teams: input.teams,
    venueSlugs: venues.map((venue) => venue.slug),
    venueNames,
  });
  const { day, date } = splitDateStamp(input.startsAt);
  const side = (
    team: {
      name: string;
      shortCode: string;
      primaryColour: string | null;
    } | null,
    role: "home" | "away",
  ): TicketSide | null =>
    team
      ? {
          name: team.name,
          short: team.shortCode || shortCode(team.name),
          colour: watchFixtureFill(team.primaryColour ?? null, role),
        }
      : null;
  const home = side(face.home, "home") ?? {
    name: input.title,
    short: shortCode(input.title),
    colour: FALLBACK_COLOURS[0],
  };
  return {
    key: input.key,
    href: input.href,
    competition: input.competition?.trim() || null,
    day,
    date,
    time: face.centre.kind === "kickoff" ? face.centre.label : "TBC",
    where: input.where?.trim() || null,
    home,
    away: side(face.away, "away"),
    title: input.title,
    bars: venues.length,
  };
}

export type ResultRowModel = Ticket & {
  homeScore: number | null;
  awayScore: number | null;
};

export function hasScore(
  row: Pick<ResultRowModel, "homeScore" | "awayScore">,
): boolean {
  return (
    typeof row.homeScore === "number" &&
    Number.isFinite(row.homeScore) &&
    typeof row.awayScore === "number" &&
    Number.isFinite(row.awayScore)
  );
}

/** Fixtures that kick off within `days` of now. */
export function countWithinDays(
  fixtures: readonly Pick<UpcomingFixture, "startsAt">[],
  now: Date,
  days: number,
): number {
  const end = now.getTime() + days * 24 * 60 * 60 * 1000;
  return fixtures.filter((fixture) => {
    const at = fixture.startsAt ? Date.parse(fixture.startsAt) : NaN;
    return Number.isFinite(at) && at <= end;
  }).length;
}

export type StandingRow = {
  team: string;
  colour: string | null;
  played: number | null;
  won: number | null;
  points: number | null;
};

/** CMS table rows: drop rows without a team, keep the editor's order. */
export function cleanStandings(
  rows: readonly {
    team?: string | null;
    colour?: string | null;
    played?: number | null;
    won?: number | null;
    points?: number | null;
  }[],
): StandingRow[] {
  return rows
    .filter((row) => typeof row.team === "string" && row.team.trim())
    .map((row) => ({
      team: (row.team as string).trim(),
      colour: row.colour ?? null,
      played: num(row.played),
      won: num(row.won),
      points: num(row.points),
    }));
}

function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** South African sides, highlighted in league tables. */
export const SA_SIDES = [
  "Bulls",
  "Lions",
  "Sharks",
  "Stormers",
  "Cheetahs",
  "Griquas",
  "Pumas",
  "Western Province",
  "Springboks",
] as const;

export function breadcrumbJsonLd(
  siteUrl: string,
  items: readonly [name: string, path: string][],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: `${siteUrl}${path}`,
    })),
  };
}

/** Short name for buttons and headings: "United Rugby Championship" → "URC". */
export function seriesShortName(
  name: string,
  shortName?: string | null,
): string {
  const explicit = shortName?.trim();
  if (explicit) return explicit;
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length < 3) return name.trim();
  return words
    .filter((word) => /^[A-Z0-9]/.test(word))
    .map((word) => word[0])
    .join("");
}
