import { fixtureMatchesEventsSport } from "../events/scope.ts";
import { inferSportSlug, resolveSportSlug } from "./catalog.ts";
import {
  canonicalizeFixtureTitle,
  EVENT_CMS_PROJECTION,
  fixtureCalendarDay,
  fixtureSlugFromTitle,
  normalizeFixtureKey,
  parseFixtureSlug,
  sortUpcomingFixtures,
  UPCOMING_GRACE_MS,
  type UpcomingFixture,
} from "./events-feed.ts";

/** Resolve a CMS event by `slug.current` when /events/[slug] has no day suffix. */
export const EVENTS_CMS_BY_SLUG_QUERY = `*[
  _type == "event" &&
  slug.current == $slug
][0] {
  ${EVENT_CMS_PROJECTION}
}`;

export type VenueScreeningDisplay = {
  title: string;
  startsAt: string;
  setupTags?: string[];
  href?: string | null;
};

export type MergeVenueScreeningsOptions = {
  /**
   * Hub sport for a sport-scoped page (`rugby`, `soccer`, `cricket`,
   * `motorsport`). Omit on venue detail, which lists every screening.
   */
  sportSlug?: string | null;
  /** Resolved broadcast slugs for this venue. Used only when a screening has no fixture sport. */
  broadcastSlugs?: readonly string[];
};

function asIso(value: string | null | undefined): string | null {
  const text = (value ?? "").trim();
  if (!text) return null;
  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

function fixtureMatchesPublicSlug(
  fixture: UpcomingFixture,
  needle: string,
): boolean {
  if (fixture.slug === needle) return true;
  const { baseSlug } = parseFixtureSlug(fixture.slug);
  if (baseSlug === needle) return true;
  return fixtureSlugFromTitle(fixture.title) === needle;
}

/**
 * Resolve a public /events/[slug] — exact title+day slug first, then CMS
 * slug or title slug without a day (soonest upcoming when several match).
 */
export function findFixtureBySlug(
  fixtures: UpcomingFixture[],
  slug: string,
  now: Date = new Date(),
): UpcomingFixture | null {
  const needle = slug.trim().toLowerCase();
  if (!needle) return null;

  const exact = fixtures.filter((item) => item.slug === needle);
  if (exact.length === 1) return exact[0] ?? null;
  if (exact.length > 1) return sortUpcomingFixtures(exact, now)[0] ?? null;

  const aliases = fixtures.filter((item) =>
    fixtureMatchesPublicSlug(item, needle),
  );
  if (aliases.length === 0) return null;
  return sortUpcomingFixtures(aliases, now)[0] ?? null;
}

/** Public slugs that should 200 for this fixture (canonical + CMS + title). */
export function fixturePublicSlugs(fixture: UpcomingFixture): string[] {
  const slugs = new Set<string>();
  const canonical = fixture.slug.trim().toLowerCase();
  if (canonical) slugs.add(canonical);
  const { baseSlug } = parseFixtureSlug(canonical);
  if (baseSlug) slugs.add(baseSlug);
  const titleSlug = fixtureSlugFromTitle(fixture.title);
  if (titleSlug) slugs.add(titleSlug);
  return [...slugs];
}

/** List / hero / Tonight always open the Events detail path. */
export function fixtureWatchHref(fixture: UpcomingFixture): string {
  return `/fixtures/${fixture.slug}`;
}

function fixtureSaDay(fixture: UpcomingFixture): string | null {
  return fixtureCalendarDay(fixture.startsAt) ?? parseFixtureSlug(fixture.slug).day;
}

/**
 * Homepage Tonight rows — only fixtures that already exist on /events.
 * Prefer the current SA calendar day; otherwise the soonest upcoming.
 */
export function tonightFixtureTeasers(
  fixtures: UpcomingFixture[],
  now: Date = new Date(),
  limit = 3,
): { items: UpcomingFixture[]; heading: "Tonight" | "Coming up" } {
  const sorted = sortUpcomingFixtures(fixtures, now);
  const today = fixtureCalendarDay(now.toISOString());
  const sameDay = today
    ? sorted.filter((item) => fixtureSaDay(item) === today)
    : [];
  if (sameDay.length > 0) {
    return { items: sameDay.slice(0, limit), heading: "Tonight" };
  }
  return { items: sorted.slice(0, limit), heading: "Coming up" };
}

function isUpcomingKickoff(iso: string, now: Date): boolean {
  const time = Date.parse(iso);
  if (!Number.isFinite(time)) return Boolean(iso.trim());
  return time >= now.getTime() - UPCOMING_GRACE_MS;
}

function fixtureMatchingScreening(
  fixtures: UpcomingFixture[],
  title: string,
  startsAt: string | null,
): UpcomingFixture | null {
  const key = normalizeFixtureKey(title, startsAt);
  return (
    fixtures.find(
      (item) => normalizeFixtureKey(item.title, item.startsAt) === key,
    ) ??
    fixtures.find(
      (item) =>
        canonicalizeFixtureTitle(item.title) === canonicalizeFixtureTitle(title),
    ) ??
    null
  );
}

function uniqueBroadcastSports(slugs: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const slug of slugs) {
    const resolved = resolveSportSlug(slug);
    if (!resolved || seen.has(resolved)) continue;
    seen.add(resolved);
    out.push(resolved);
  }
  return out;
}

/**
 * True when this screening belongs on a sport-scoped watch page.
 * A matched fixture's sport wins. Otherwise the title, then a venue that
 * broadcasts only this sport. Multi-sport bars do not guess.
 */
function screeningMatchesPageSport(
  title: string,
  startsAt: string | null,
  fixtures: UpcomingFixture[],
  sportSlug: string,
  broadcastSlugs: readonly string[],
): boolean {
  const match = fixtureMatchingScreening(fixtures, title, startsAt);
  if (match?.sportSlug) return fixtureMatchesEventsSport(match, sportSlug);

  const inferred = inferSportSlug(title);
  if (inferred) {
    return fixtureMatchesEventsSport({ sportSlug: inferred }, sportSlug);
  }

  const broadcasts = uniqueBroadcastSports(broadcastSlugs);
  if (broadcasts.length === 1) {
    return fixtureMatchesEventsSport({ sportSlug: broadcasts[0] }, sportSlug);
  }
  return false;
}

/**
 * CMS `upcoming_screenings` plus fixtures that already list this venue.
 * Past kickoffs drop after the grace window. Matching Events rows get an href.
 * Pass `sportSlug` on `/watch/{sport}/{city}` so another sport's kickoff
 * cannot become the next line.
 */
export function mergeVenueUpcomingScreenings(
  venue: {
    slug: string;
    upcoming_screenings?:
      | { title?: string | null; startsAt?: string | null; setupTags?: string[] }[]
      | null;
  },
  fixtures: UpcomingFixture[],
  now: Date = new Date(),
  options: MergeVenueScreeningsOptions = {},
): VenueScreeningDisplay[] {
  const venueSlug = venue.slug.trim();
  const pageSport = options.sportSlug?.trim() || null;
  const broadcastSlugs = options.broadcastSlugs ?? [];
  const byKey = new Map<string, VenueScreeningDisplay>();

  function upsert(item: VenueScreeningDisplay) {
    const title = item.title.trim();
    const startsAt = item.startsAt.trim();
    if (!title || !startsAt) return;
    if (!isUpcomingKickoff(startsAt, now)) return;
    const key = normalizeFixtureKey(title, asIso(startsAt));
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, {
        title,
        startsAt,
        setupTags: item.setupTags,
        href: item.href ?? null,
      });
      return;
    }
    if (!existing.href && item.href) existing.href = item.href;
    if (
      (!existing.setupTags || existing.setupTags.length === 0) &&
      item.setupTags &&
      item.setupTags.length > 0
    ) {
      existing.setupTags = item.setupTags;
    }
  }

  for (const screening of venue.upcoming_screenings ?? []) {
    const title = (screening.title ?? "").trim();
    const startsAt = (screening.startsAt ?? "").trim();
    if (!title || !startsAt) continue;
    const startsAtIso = asIso(startsAt);
    if (
      pageSport &&
      !screeningMatchesPageSport(
        title,
        startsAtIso,
        fixtures,
        pageSport,
        broadcastSlugs,
      )
    ) {
      continue;
    }
    const match = fixtureMatchingScreening(fixtures, title, startsAtIso);
    upsert({
      title,
      startsAt,
      setupTags: screening.setupTags,
      href: match ? `/fixtures/${match.slug}` : null,
    });
  }

  if (venueSlug) {
    for (const fixture of fixtures) {
      if (!fixture.venues.some((item) => item.slug === venueSlug)) continue;
      if (!fixture.startsAt) continue;
      if (pageSport && !fixtureMatchesEventsSport(fixture, pageSport)) continue;
      upsert({
        title: fixture.title,
        startsAt: fixture.startsAt,
        href: `/fixtures/${fixture.slug}`,
      });
    }
  }

  return [...byKey.values()].sort((a, b) => {
    const aTime = Date.parse(a.startsAt);
    const bTime = Date.parse(b.startsAt);
    if (Number.isFinite(aTime) && Number.isFinite(bTime)) return aTime - bTime;
    if (Number.isFinite(aTime)) return -1;
    if (Number.isFinite(bTime)) return 1;
    return a.title.localeCompare(b.title);
  });
}
