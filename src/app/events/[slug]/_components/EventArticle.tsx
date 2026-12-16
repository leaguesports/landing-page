import { ConversionKit } from "@/components/conversion/ConversionKit";
import { Confetti, Dots, IconPattern } from "@/components/decor/SportPatterns";
import {
  Crumbs,
  Pill,
  Scoreboard,
  SectionHead,
  Tabs,
  TicketRail,
  k,
  kitType,
  wrap,
} from "@/components/follow/FollowKit";
import {
  isFollowSport,
  isSeriesSlug,
  seriesPagePath,
  seriesShortName,
  sportPagePath,
  toTicket,
} from "@/lib/follow/follow-pages";
import { CoverageNotify } from "@/components/conversion/CoverageNotify";
import { DeepLinkLand } from "@/components/conversion/DeepLinkLand";
import {
  FixtureFaqSection,
  FixtureInternalLinks,
  FixtureIntroSection,
} from "@/components/events/FixtureSeoSections";
import { OpenF1WeekendSection } from "@/components/events/OpenF1WeekendSection";
import { ReserveLink } from "@/components/specials/ReserveLink";
import { RESERVE_BUTTON_DARK } from "@/components/specials/reserve-styles";
import { SpecialOffer } from "@/components/specials/SpecialOffer";
import { FeaturedVenueCard } from "@/components/venues/FeaturedVenueCard";
import {
  watchFixtureFill,
  watchFixtureInk,
  watchFixtureSides,
  type WatchFixtureSide,
} from "@/lib/intent/watch-fixture-card";
import { MatchCountdown } from "@/components/events/MatchCountdown";
import { fixtureWatchHref } from "@/lib/sports/events-path";
import { googleCalendarHref } from "@/lib/events/calendar-link";
import { getSiteBaseUrl } from "@/lib/site-url";
import { BellRing, CalendarPlus, ChevronRight, Tv } from "lucide-react";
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
        className={`${kitType} flex size-16 items-center justify-center rounded-full text-xl ring-4 ring-white/15 sm:size-20 sm:text-2xl`}
        style={{ backgroundColor: fill, color: watchFixtureInk(fill) }}
      >
        {side.shortCode}
      </span>
      <span
        className={`${kitType} text-base leading-[0.95] text-white sm:text-xl`}
      >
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

  const kickoffWeekday = formatKickoff(kickoff, { weekday: "short" });
  const kickoffDate = formatKickoff(kickoff, {
    day: "numeric",
    month: "short",
  });
  const longName =
    Math.max(sides.home?.name.length ?? 0, sides.away?.name.length ?? 0) > 12;
  const tabs: [string, string][] = sectionTabs.map((tab) => [
    tab.label,
    tab.id,
  ]);

  return (
    <div className="min-h-screen bg-white pb-24 text-[#0b0f0c]">
      <DeepLinkLand
        pageType="event"
        sport={fixture.sportSlug}
        slug={fixture.slug}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="overflow-hidden">
        {/* HERO */}
        <header className="relative">
          <IconPattern
            color="#0b0f0c"
            opacity={0.05}
            className="[mask-image:linear-gradient(90deg,black,transparent_55%)]"
          />
          <Confetti
            colors={["#3dff8a", "#ff4d2e", "#0b0f0c"]}
            count={10}
            seed={6}
            className="opacity-60 [mask-image:linear-gradient(90deg,black_0%,transparent_45%)]"
          />
          <div
            className={`${wrap} relative grid items-center gap-12 pt-8 pb-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:pt-12 lg:pb-20`}
          >
            <div className="relative z-10 min-w-0">
              <Crumbs
                items={crumbs.map((crumb, index) => [
                  crumb.name,
                  index === crumbs.length - 1 ? null : crumb.path,
                ])}
              />
              <div className="mt-5">
                <Pill>{profile.eyebrow}</Pill>
              </div>
              {sides.home && sides.away ? (
                <h1
                  className={`${kitType} mt-5 leading-[0.85] ${
                    longName
                      ? "text-[2.6rem] sm:text-[4.5rem]"
                      : "text-[3.4rem] sm:text-[6rem]"
                  }`}
                >
                  <span className="block">{sides.home.name}</span>
                  <span className="relative my-1 inline-block px-3">
                    <span
                      className="absolute inset-x-0 top-[10%] bottom-[6%] rounded-lg"
                      style={{ background: k.main }}
                    />
                    <span className="relative">vs</span>
                  </span>
                  <span className="block">{sides.away.name}</span>
                </h1>
              ) : (
                <h1
                  className={`${kitType} mt-5 text-[3rem] leading-[0.85] sm:text-[5.5rem]`}
                >
                  {profile.shortName}
                </h1>
              )}
              {headerFacts.length > 0 ? (
                <ul className="mt-6 flex flex-wrap gap-2">
                  {headerFacts.map((fact) => (
                    <li
                      key={fact.label}
                      className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-bold"
                      style={{ background: k.panel }}
                    >
                      {fact.label === "Broadcast" ? (
                        <Tv className="h-4 w-4" aria-hidden />
                      ) : null}
                      <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
                        {fact.label === "Host" ? voice.hostLabel : fact.label}
                      </span>
                      {fact.href ? (
                        <Link
                          href={fact.href}
                          className="underline decoration-[var(--color-brand)] decoration-2 underline-offset-2"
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
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <ConversionKit
                  matrix={matrix}
                  tone="watch"
                  surface="light"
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
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-[#0b0f0c] px-5 py-2 text-sm font-black uppercase italic transition-transform hover:-translate-y-0.5"
                  >
                    <CalendarPlus className="h-4 w-4" aria-hidden />
                    Add to calendar
                  </a>
                ) : null}
              </div>
            </div>

            {/* Match card */}
            <div className="relative">
              <Dots
                color="#0b0f0c"
                className="-top-8 -left-8 h-32 w-40 opacity-25"
              />
              <div
                className="absolute top-5 -right-5 bottom-[-1.25rem] left-5 overflow-hidden rounded-[1.75rem]"
                style={{ background: k.main }}
              >
                <IconPattern
                  color="#0b0f0c"
                  opacity={0.12}
                  size={22}
                  gap={48}
                />
              </div>
              <div
                className="relative overflow-hidden rounded-[1.75rem] text-white"
                style={{
                  background: "#0b0f0c",
                  backgroundImage: heroBackground(sides.home, sides.away),
                }}
              >
                {fixture.imageUrl ? (
                  <Image
                    src={fixture.imageUrl}
                    alt=""
                    fill
                    priority
                    sizes="(min-width:1024px) 36rem, 100vw"
                    className="object-cover opacity-25"
                  />
                ) : null}
                <IconPattern
                  color="#3dff8a"
                  opacity={0.08}
                  size={22}
                  gap={50}
                />
                <div className="relative p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate text-[11px] font-black tracking-widest uppercase opacity-70">
                      {fixture.competition ?? voice.startLabel}
                    </span>
                    <MatchCountdown startsAt={kickoff} />
                  </div>
                  {sides.home && sides.away ? (
                    <div className="mt-7 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
                      <TeamBlock side={sides.home} role="home" />
                      <div className="flex flex-col items-center gap-1">
                        <span
                          className={`${kitType} text-[2.6rem] text-[var(--color-brand)] tabular-nums sm:text-6xl`}
                        >
                          {kickoffTime ?? "TBC"}
                        </span>
                        {kickoffDay ? (
                          <span className="text-[11px] font-black tracking-widest text-zinc-300 uppercase">
                            {kickoffDay}
                          </span>
                        ) : null}
                      </div>
                      <TeamBlock side={sides.away} role="away" />
                    </div>
                  ) : (
                    <div className="mt-7 flex flex-col items-center gap-1 text-center">
                      <span
                        className={`${kitType} text-6xl text-[var(--color-brand)] tabular-nums sm:text-7xl`}
                      >
                        {kickoffTime ?? "TBC"}
                      </span>
                      <span className="text-xs font-black tracking-widest text-zinc-300 uppercase">
                        {kickoffDay ?? kickoffLabel}
                      </span>
                    </div>
                  )}
                  <a
                    href="#where-to-watch"
                    className="mt-7 flex min-h-12 items-center justify-between rounded-full bg-[var(--color-brand)] px-5 text-[#0b0f0c] transition-transform hover:-translate-y-0.5"
                  >
                    <span className="font-black uppercase italic">
                      {fixture.venues.length
                        ? `${fixture.venues.length} ${fixture.venues.length === 1 ? "bar" : "bars"} showing it`
                        : "Where to watch"}
                    </span>
                    <ChevronRight className="h-5 w-5" aria-hidden />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </header>

        <Tabs items={tabs} />

        <section className={`${wrap} pt-10`}>
          <Scoreboard
            stats={[
              fixture.venues.length
                ? [String(fixture.venues.length), "Bars showing it"]
                : [kickoffWeekday ?? "TBC", "Matchday"],
              [kickoffTime ?? "TBC", "Kickoff SAST"],
              [kickoffDate ?? "TBC", "Date"],
            ]}
          />
        </section>

        <section
          id="where-to-watch"
          className={`${wrap} scroll-mt-24 pt-14`}
          aria-labelledby="watch-title"
        >
          <SectionHead
            title={
              <span id="watch-title">
                Where to
                <br />
                watch
              </span>
            }
            link={["All bars", watchAllHref]}
          />
          {venueCards.length > 0 ? (
            <>
              <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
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
                                  href={reserveHrefForSpecial(special, message)}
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
                <p className="mt-4 text-sm font-semibold">
                  <Link
                    href={watchAllHref}
                    className="font-black uppercase italic underline decoration-[var(--color-brand)] decoration-4 underline-offset-4"
                  >
                    {moreVenueCount} more venue
                    {moreVenueCount === 1 ? "" : "s"}
                  </Link>{" "}
                  screening this.
                </p>
              ) : null}
            </>
          ) : (
            <div
              className="relative mt-8 overflow-hidden rounded-3xl p-6 sm:p-8"
              style={{ background: k.panel }}
            >
              <IconPattern
                color="#0b0f0c"
                opacity={0.05}
                size={20}
                gap={48}
                className="[mask-image:linear-gradient(90deg,transparent_40%,black)]"
              />
              <div className="relative grid gap-6 md:grid-cols-[1fr_1.1fr] md:items-center">
                <div>
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#0b0f0c] text-[var(--color-brand)]">
                    <BellRing className="h-5 w-5" aria-hidden />
                  </span>
                  <h3
                    className={`${kitType} mt-4 text-3xl leading-[0.9] sm:text-4xl`}
                  >
                    Be first to know
                    <br />
                    where it&apos;s on
                  </h3>
                  <p className="mt-3 text-base leading-relaxed opacity-75">
                    No venue has listed this screening yet. {voice.watchEmpty}
                  </p>
                </div>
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
          )}
        </section>

        {weekend ? (
          <div className={`${wrap} scroll-mt-24 pt-14`}>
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
            className={`${wrap} scroll-mt-24 pt-14`}
            aria-labelledby="up-next-title"
          >
            <SectionHead
              title={
                <span id="up-next-title">
                  Up
                  <br />
                  next
                </span>
              }
              link={["All fixtures", listHref]}
            />
            <TicketRail
              tickets={upNext.map((item) =>
                toTicket({
                  key: item.slug,
                  href: fixtureWatchHref(item),
                  title: item.title,
                  startsAt: item.startsAt,
                  teams: item.teams,
                  competition: item.competition,
                  venues: item.venues,
                  where: item.hostVenue?.name ?? null,
                }),
              )}
            />
          </section>
        ) : null}

        <div
          className={`${wrap} grid gap-10 pt-14 lg:grid-cols-[minmax(0,1fr)_20rem]`}
        >
          <div className="min-w-0">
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
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative overflow-hidden rounded-3xl bg-[#0b0f0c] p-6 text-white">
              <IconPattern color="#3dff8a" opacity={0.08} size={20} gap={46} />
              <p className={`${kitType} relative text-3xl`}>Match facts</p>
              <dl className="relative mt-5 divide-y divide-dashed divide-white/20">
                {[
                  ["Kickoff", kickoffTime ? `${kickoffTime} SAST` : "TBC"],
                  ["Date", kickoffDay ?? "TBC"],
                  ["Competition", fixture.competition ?? sport ?? "Fixture"],
                  ...headerFacts.map((fact) => [
                    fact.label === "Host" ? voice.hostLabel : fact.label,
                    fact.value,
                  ]),
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-baseline justify-between gap-4 py-3"
                  >
                    <dt className="text-[11px] font-black tracking-widest uppercase opacity-60">
                      {label}
                    </dt>
                    <dd className="text-right text-sm font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
              {calendarHref ? (
                <a
                  href={calendarHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative mt-5 flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-brand)] px-5 text-sm font-black text-[#0b0f0c] uppercase italic"
                >
                  <CalendarPlus className="h-4 w-4" aria-hidden />
                  Add to calendar
                </a>
              ) : null}
            </div>
          </aside>
        </div>

        {/* CTA */}
        <section className={`${wrap} pt-14`}>
          <div className="relative overflow-hidden rounded-[2rem] bg-[#0b0f0c] px-8 py-12 text-white sm:px-14">
            <span className="absolute inset-y-0 right-0 w-1/2 translate-x-16 -skew-x-12 overflow-hidden bg-[var(--color-brand)] opacity-90">
              <IconPattern color="#0b0f0c" opacity={0.14} size={26} gap={60} />
            </span>
            <Confetti
              colors={["#3dff8a", "#ff4d2e"]}
              count={8}
              seed={13}
              className="opacity-70 [mask-image:linear-gradient(90deg,black,transparent_50%)]"
            />
            <div className="relative max-w-lg">
              <h2 className={`${kitType} text-5xl leading-[0.85] sm:text-6xl`}>
                Showing
                <br />
                this match?
              </h2>
              <p className="mt-3 font-semibold opacity-80">
                List your bar free and fans looking for {profile.shortName} will
                find you.
              </p>
              <Link
                href="/claim"
                className="mt-6 inline-flex min-h-12 items-center rounded-full bg-[var(--color-brand)] px-7 text-[#0b0f0c]"
              >
                <span className="font-black uppercase italic">
                  Claim your venue →
                </span>
              </Link>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
