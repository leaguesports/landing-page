import { ConversionKit } from "@/components/conversion/ConversionKit";
import {
  isFollowSport,
  isSeriesSlug,
  seriesPagePath,
  seriesShortName,
  sportPagePath,
} from "@/lib/follow/follow-pages";
import { CoverageNotify } from "@/components/conversion/CoverageNotify";
import { DeepLinkLand } from "@/components/conversion/DeepLinkLand";
import {
  FixtureFaqSection,
  FixtureInternalLinks,
  FixtureIntroSection,
} from "@/components/events/FixtureSeoSections";
import { OpenF1WeekendSection } from "@/components/events/OpenF1WeekendSection";
import { VenueSectionNav } from "@/app/venues/[venue]/_components/VenueSectionNav";
import { ReserveLink } from "@/components/specials/ReserveLink";
import { RESERVE_BUTTON_DARK } from "@/components/specials/reserve-styles";
import { SpecialOffer } from "@/components/specials/SpecialOffer";
import { FeaturedVenueCard } from "@/components/venues/FeaturedVenueCard";
import {
  formatWatchFixtureDateStamp,
  watchFixtureFill,
  watchFixtureInk,
  watchFixtureSides,
  type WatchFixtureSide,
} from "@/lib/intent/watch-fixture-card";
import { MatchCountdown } from "@/components/events/MatchCountdown";
import { fixtureWatchHref } from "@/lib/sports/events-path";
import { googleCalendarHref } from "@/lib/events/calendar-link";
import { getSiteBaseUrl } from "@/lib/site-url";
import { BellRing, CalendarPlus, ChevronRight, Store, Tv } from "lucide-react";
import type { FeaturedHomeVenue } from "@/lib/venues/featured-home";
import { buildFixtureProfile } from "@/lib/events/profile";
import { eventSportVoice } from "@/lib/events/sport-voice";
import { intentPath } from "@/lib/intent/paths";
import type { FixtureRelatedLink } from "@/lib/events/links";
import type { CtaMatrix } from "@/lib/conversion/cta-matrix";
import type { OpenF1Weekend } from "@/lib/openf1/openf1";
import {
  reserveHrefForSpecial,
  reserveHrefForVenue,
  reserveMessageForSpecial,
  specialMatchesFixtureVenue,
} from "@/lib/specials/match";
import type { VenueSpecial } from "@/sanity/schemaTypes/special";
import {
  FIXTURE_TIMEZONE,
  type FixtureFaq,
  type UpcomingFixture,
} from "@/lib/sports/events-feed";
import Image from "next/image";
import Link from "next/link";

const HEADER_FACTS = new Set(["Host", "Circuit", "Broadcast"]);

function formatKickoff(
  startsAt: string | null,
  options: Intl.DateTimeFormatOptions,
): string | null {
  if (!startsAt) return null;
  const date = new Date(startsAt);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: FIXTURE_TIMEZONE,
    ...options,
  }).format(date);
}

function TeamBlock({
  side,
  role,
}: {
  side: WatchFixtureSide;
  role: "home" | "away";
}) {
  const fill = watchFixtureFill(side.primaryColour, role);
  return (
    <span className="flex min-w-0 flex-col items-center gap-3 text-center">
      <span
        aria-hidden
        className="flex size-16 items-center justify-center rounded-full font-display text-lg font-extrabold ring-4 ring-white/10 sm:size-24 sm:text-2xl"
        style={{ backgroundColor: fill, color: watchFixtureInk(fill) }}
      >
        {side.shortCode}
      </span>
      <span className="text-base leading-tight font-bold text-white sm:text-2xl">
        {side.name}
      </span>
    </span>
  );
}

/** Soft team-colour glows behind the hero, one from each side. */
function heroBackground(
  home: WatchFixtureSide | null,
  away: WatchFixtureSide | null,
): string {
  const glow = (colour: string, at: string) =>
    `radial-gradient(60% 90% at ${at}, ${colour}59 0%, transparent 70%)`;
  const layers = [
    home ? glow(watchFixtureFill(home.primaryColour, "home"), "0% 60%") : null,
    away
      ? glow(watchFixtureFill(away.primaryColour, "away"), "100% 60%")
      : null,
    "radial-gradient(50% 60% at 50% 0%, rgba(61,255,138,0.10) 0%, transparent 70%)",
  ].filter(Boolean);
  return layers.join(", ");
}

/** Faint halfway line and centre circle, like a pitch seen from the stand. */
function PitchLines() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 1200 600"
    >
      <g fill="none" stroke="#fff" strokeWidth="2">
        <path d="M600 0v600" />
        <circle cx="600" cy="300" r="110" />
        <rect x="-2" y="150" width="170" height="300" />
        <rect x="1032" y="150" width="170" height="300" />
      </g>
    </svg>
  );
}

function UpNextCard({ fixture }: { fixture: UpcomingFixture }) {
  const sides = watchFixtureSides({
    title: fixture.title,
    teams: fixture.teams,
  });
  const stamp = fixture.startsAt
    ? formatWatchFixtureDateStamp(fixture.startsAt)
    : null;
  const count = fixture.venues.length;
  return (
    <li className="flex min-w-0">
      <Link
        href={fixtureWatchHref(fixture)}
        className="flex w-full flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-950"
      >
        <span className="flex items-center justify-between gap-2 text-xs text-zinc-500">
          <span className="truncate font-semibold tracking-[0.06em] uppercase">
            {fixture.competition ?? "Fixture"}
          </span>
          {stamp ? (
            <span className="shrink-0 tabular-nums">{stamp}</span>
          ) : null}
        </span>
        {sides.home && sides.away ? (
          <span className="flex flex-col gap-2">
            {[sides.home, sides.away].map((side, index) => (
              <span key={side.name} className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="size-5 shrink-0 rounded-full border border-black/10"
                  style={{
                    backgroundColor: watchFixtureFill(
                      side.primaryColour,
                      index === 0 ? "home" : "away",
                    ),
                  }}
                />
                <span className="truncate font-semibold text-zinc-950">
                  {side.name}
                </span>
              </span>
            ))}
          </span>
        ) : (
          <span className="font-semibold text-zinc-950">{fixture.title}</span>
        )}
        <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-emerald-800">
          {count > 0
            ? `${count} venue${count === 1 ? "" : "s"} showing it`
            : "Where to watch"}
          <ChevronRight className="h-4 w-4" aria-hidden />
        </span>
      </Link>
    </li>
  );
}

export function EventArticle({
  fixture,
  sport,
  kickoffLabel,
  weekend,
  intro,
  localAngle,
  editorialFaqs,
  internalLinks,
  moreLabel,
  listHref,
  matrix,
  venueCards,
  kickoff,
  circuitLine,
  jsonLd,
  specials,
  upNext = [],
}: {
  fixture: UpcomingFixture;
  sport: string | null;
  kickoffLabel: string | null;
  weekend: OpenF1Weekend | null;
  kickoff: string | null;
  intro: string | null;
  localAngle: string | null;
  editorialFaqs: FixtureFaq[];
  internalLinks: FixtureRelatedLink[];
  moreLabel: string;
  listHref: string;
  matrix: CtaMatrix;
  venueCards: FeaturedHomeVenue[];
  circuitLine: string | null;
  jsonLd: unknown;
  specials: VenueSpecial[];
  upNext?: UpcomingFixture[];
}) {
  const voice = eventSportVoice({
    sportSlug: fixture.sportSlug,
    sportName: sport,
    series: fixture.series,
    title: fixture.title,
    circuitLine,
  });
  const profile = buildFixtureProfile({
    title: fixture.title,
    sportSlug: fixture.sportSlug,
    sportName: sport,
    competition: fixture.competition,
    series: fixture.series,
    teams: fixture.teams,
    startsAt: fixture.startsAt,
    broadcastInfo: fixture.broadcastInfo,
    venues: fixture.venues,
    hostVenue: fixture.hostVenue,
    circuitLine,
  });
  const hasEditorial = Boolean(intro || localAngle);
  const related = internalLinks.filter(
    (link) =>
      link.kind === "guide" || (link.kind === "fixture" && upNext.length === 0),
  );
  const headerFacts = profile.facts.filter((fact) =>
    HEADER_FACTS.has(fact.label),
  );
  const followSport =
    sport && fixture.sportSlug && isFollowSport(fixture.sportSlug)
      ? fixture.sportSlug
      : null;
  const seriesSlug = isSeriesSlug(fixture.series) ? fixture.series : null;
  const crumbs = [
    { name: "Home", path: "/" },
    followSport
      ? { name: sport as string, path: sportPagePath(followSport) }
      : { name: sport ? `${sport} fixtures` : "Events", path: listHref },
    ...(seriesSlug && fixture.competition?.trim()
      ? [
          {
            name: seriesShortName(fixture.competition.trim()),
            path: seriesPagePath(seriesSlug),
          },
        ]
      : []),
    { name: profile.shortName, path: `/events/${fixture.slug}` },
  ];
  const sides = watchFixtureSides({
    title: fixture.title,
    teams: fixture.teams,
  });
  const kickoffTime = formatKickoff(kickoff, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const kickoffDay = formatKickoff(kickoff, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const moreVenueCount = fixture.venues.length - venueCards.length;
  const watchAllHref = intentPath("watch", fixture.sportSlug);
  const calendarHref = googleCalendarHref({
    title: profile.shortName,
    startsAt: kickoff,
    endsAt: weekend?.meeting.dateEnd ?? null,
    pageUrl: `${getSiteBaseUrl()}/events/${fixture.slug}`,
    details: fixture.broadcastInfo ? `On ${fixture.broadcastInfo}` : null,
  });
  const sectionTabs = [
    { id: "where-to-watch", label: "Watch" },
    weekend ? { id: "weekend-timetable", label: "Timetable" } : null,
    hasEditorial ? { id: "about", label: "About" } : null,
    editorialFaqs.length > 0 ? { id: "questions", label: "Questions" } : null,
    upNext.length > 0 ? { id: "up-next", label: "Up next" } : null,
    related.length > 0 ? { id: "more", label: "More" } : null,
  ].filter((tab): tab is { id: string; label: string } => tab !== null);

  return (
    <div className="min-h-screen bg-white pb-24 text-zinc-950">
      <DeepLinkLand
        pageType="event"
        sport={fixture.sportSlug}
        slug={fixture.slug}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article>
        <header
          className="relative isolate overflow-hidden bg-[#0c0f0c] text-white"
          style={{ backgroundImage: heroBackground(sides.home, sides.away) }}
        >
          {fixture.imageUrl ? (
            <Image
              src={fixture.imageUrl}
              alt=""
              fill
              priority
              sizes="100vw"
              className="-z-10 object-cover opacity-30"
            />
          ) : null}
          <PitchLines />
          <div className="relative mx-auto max-w-5xl px-4 pt-6 pb-10 sm:px-6 sm:pt-8 sm:pb-14 lg:px-8">
            <nav aria-label="Breadcrumb" className="text-sm text-zinc-400">
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {crumbs.map((crumb, index) => {
                  const last = index === crumbs.length - 1;
                  return (
                    <li key={crumb.path} className="flex items-center gap-2">
                      {index > 0 ? <span aria-hidden>/</span> : null}
                      {last ? (
                        <span className="text-zinc-200">
                          {profile.shortName}
                        </span>
                      ) : (
                        <Link href={crumb.path} className="hover:text-white">
                          {crumb.name}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>

            <div className="mt-8 flex flex-col items-center text-center">
              <p className="text-xs font-semibold tracking-[0.1em] text-[var(--color-brand)] uppercase">
                {profile.eyebrow}
              </p>
              <h1
                className={
                  sides.home && sides.away
                    ? "sr-only"
                    : "mt-3 font-display text-4xl leading-tight text-white sm:text-6xl"
                }
              >
                {profile.shortName}
              </h1>
            </div>

            {sides.home && sides.away ? (
              <div className="mt-8 grid grid-cols-[1fr_auto_1fr] items-start gap-3 sm:gap-8">
                <TeamBlock side={sides.home} role="home" />
                <div className="flex flex-col items-center gap-2 pt-3 text-center sm:pt-6">
                  <span className="font-display text-4xl font-extrabold tabular-nums sm:text-6xl">
                    {kickoffTime ?? "TBC"}
                  </span>
                  {kickoffDay ? (
                    <span className="text-sm text-zinc-300 sm:text-base">
                      {kickoffDay}
                    </span>
                  ) : null}
                </div>
                <TeamBlock side={sides.away} role="away" />
              </div>
            ) : kickoffLabel ? (
              <p className="mt-4 text-center text-lg text-zinc-200">
                <span className="font-semibold text-white">
                  {voice.startLabel}
                </span>
                <span className="text-zinc-500"> · </span>
                {kickoffLabel}
              </p>
            ) : null}

            <div className="mt-6 flex justify-center">
              <MatchCountdown startsAt={kickoff} />
            </div>

            {headerFacts.length > 0 ? (
              <ul className="mt-6 flex flex-wrap justify-center gap-2">
                {headerFacts.map((fact) => (
                  <li
                    key={fact.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-zinc-300"
                  >
                    {fact.label === "Broadcast" ? (
                      <Tv className="h-4 w-4" aria-hidden />
                    ) : null}
                    <span className="sr-only">
                      {fact.label === "Host" ? voice.hostLabel : fact.label}
                      :{" "}
                    </span>
                    {fact.href ? (
                      <Link
                        href={fact.href}
                        className="font-medium text-white hover:text-[var(--color-brand)]"
                      >
                        {fact.value}
                      </Link>
                    ) : (
                      fact.value
                    )}
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
              <ConversionKit
                matrix={matrix}
                tone="watch"
                surface="dark"
                sport={fixture.sportSlug}
                slug={fixture.slug}
                sourcePage={`/events/${fixture.slug}`}
                pageKey={`event:${fixture.slug}`}
                pageType="event"
                showSticky
                showFallback={false}
              />
              {calendarHref ? (
                <a
                  href={calendarHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-white"
                >
                  <CalendarPlus className="h-4 w-4" aria-hidden />
                  Add to calendar
                </a>
              ) : null}
            </div>
          </div>
        </header>

        <VenueSectionNav tabs={sectionTabs} label="Event sections" />

        <div className="mx-auto flex max-w-5xl flex-col gap-10 px-4 pt-8 pb-8 sm:px-6 sm:pb-12 lg:px-8">
          <section
            id="where-to-watch"
            className="scroll-mt-40"
            aria-labelledby="watch-title"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2
                id="watch-title"
                className="font-display kit text-4xl text-zinc-950 sm:text-5xl"
              >
                Where to watch
              </h2>
              {fixture.venues.length > 0 ? (
                <span className="rounded-full bg-[var(--color-brand)] px-3 py-1 text-sm font-semibold text-[#0b0f0c]">
                  {fixture.venues.length} venue
                  {fixture.venues.length === 1 ? "" : "s"} showing it
                </span>
              ) : null}
            </div>
            {venueCards.length > 0 ? (
              <>
                <ul className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
                  {venueCards.map((venue) => {
                    const message = reserveMessageForSpecial(
                      {
                        title: fixture.title,
                        eventTitle: fixture.title,
                        eventStartsAt: fixture.startsAt,
                      },
                      fixture,
                    );
                    const matched = specials.filter((special) =>
                      specialMatchesFixtureVenue(
                        special,
                        fixture,
                        venue.slug,
                        new Date(),
                      ),
                    );
                    const fallback =
                      matched.length === 0
                        ? reserveHrefForVenue(venue, message)
                        : null;
                    const hasFooter = matched.length > 0 || Boolean(fallback);
                    return (
                      <li key={venue.slug} className="flex min-w-0">
                        <FeaturedVenueCard
                          venue={venue}
                          footer={
                            hasFooter ? (
                              <div className="space-y-3 border-t border-white/10 pt-3">
                                {matched.map((special) => (
                                  <SpecialOffer
                                    key={special.id}
                                    embedded
                                    title={special.title}
                                    offer={special.offer}
                                    imageUrl={special.imageUrl}
                                    imageAlt={special.imageAlt}
                                    href={reserveHrefForSpecial(
                                      special,
                                      message,
                                    )}
                                    pageType="event"
                                    slug={fixture.slug}
                                    sport={fixture.sportSlug}
                                    surface="dark"
                                    venueName={venue.name}
                                  />
                                ))}
                                {fallback ? (
                                  <ReserveLink
                                    href={fallback}
                                    pageType="event"
                                    slug={fixture.slug}
                                    sport={fixture.sportSlug}
                                    venueName={venue.name}
                                    className={RESERVE_BUTTON_DARK}
                                  />
                                ) : null}
                              </div>
                            ) : undefined
                          }
                        />
                      </li>
                    );
                  })}
                </ul>
                {moreVenueCount > 0 ? (
                  <p className="mt-4 text-sm text-zinc-600">
                    <Link
                      href={watchAllHref}
                      className="font-medium text-zinc-950 hover:text-emerald-800"
                    >
                      {moreVenueCount} more venue
                      {moreVenueCount === 1 ? "" : "s"}
                    </Link>{" "}
                    screening this.
                  </p>
                ) : null}
              </>
            ) : (
              <div className="mt-5 grid gap-4 md:grid-cols-[3fr_2fr]">
                <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-5 sm:p-7">
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#0c0f0c] text-[var(--color-brand)]">
                    <BellRing className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-display text-2xl text-zinc-950">
                    Be first to know where it&apos;s on
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-zinc-700">
                    No venue has listed this screening yet. {voice.watchEmpty}
                  </p>
                  <div className="mt-4">
                    <CoverageNotify
                      sport={fixture.sportSlug}
                      sportName={sport}
                      sourcePage={`/events/${fixture.slug}`}
                      pageType="event"
                      showRoadmap={false}
                      trackFallbackOnView
                      tone="light"
                    />
                  </div>
                </div>
                <Link
                  href="/claim"
                  className="group flex flex-col justify-between gap-6 rounded-3xl bg-[#0c0f0c] p-5 text-white sm:p-7"
                >
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-white/10 text-[var(--color-brand)]">
                    <Store className="h-5 w-5" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-display text-2xl">
                      Showing this match?
                    </span>
                    <span className="mt-2 block text-base leading-relaxed text-zinc-300">
                      List your bar for free and fans looking for{" "}
                      {profile.shortName} will find you.
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-brand)] group-hover:underline">
                    List your venue
                    <ChevronRight className="h-4 w-4" aria-hidden />
                  </span>
                </Link>
              </div>
            )}
          </section>

          {weekend ? (
            <div className="scroll-mt-40 border-t border-zinc-200 pt-8">
              <OpenF1WeekendSection
                weekend={weekend}
                eventPageHref={fixture.eventPageHref}
                embedded
              />
            </div>
          ) : null}

          {upNext.length > 0 ? (
            <section
              id="up-next"
              className="scroll-mt-40 border-t border-zinc-200 pt-8"
              aria-labelledby="up-next-title"
            >
              <div className="flex items-end justify-between gap-3">
                <h2
                  id="up-next-title"
                  className="font-display text-3xl text-zinc-950"
                >
                  Up next
                </h2>
                <Link
                  href={listHref}
                  className="text-sm font-medium text-emerald-800 hover:underline"
                >
                  All fixtures
                </Link>
              </div>
              <ul className="mt-4 grid gap-4 sm:grid-cols-3">
                {upNext.map((item) => (
                  <UpNextCard key={item.slug} fixture={item} />
                ))}
              </ul>
            </section>
          ) : null}

          <FixtureIntroSection
            title={profile.headings.about}
            intro={intro}
            localAngle={localAngle}
          />
          <FixtureFaqSection
            title={profile.headings.questions}
            faqs={editorialFaqs}
          />
          <FixtureInternalLinks links={related} heading={moreLabel} />
        </div>
      </article>
    </div>
  );
}
