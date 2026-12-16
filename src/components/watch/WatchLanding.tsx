import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { TrackedCtaLink } from "@/components/conversion/TrackedCtaLink";
import { Confetti, Dots, IconPattern } from "@/components/decor/SportPatterns";
import {
  GuideCards,
  Pill,
  Scoreboard,
  SectionHead,
  TicketRail,
  k,
  kitType,
  wrap,
} from "@/components/follow/FollowKit";
import { VenueDirectoryCard } from "@/app/venues/_components/VenueDirectoryCard";
import { VenueHubFavouritesSlot } from "@/app/venues/_components/VenueHubFavouritesSlot";
import { VenueHubDirectories } from "@/app/venues/_components/VenueHubSections";
import { getTopGuides } from "@/app/guides/[[...route]]/actions";
import { guideHref, isGuideSlug } from "@/lib/guides/slugs";
import { safeSanityImageUrl } from "@/lib/sanity-image";
import { listWatchActivities } from "@/lib/intent/data";
import { intentPath } from "@/lib/intent/paths";
import {
  jerseyNumber,
  seriesShortName,
  toTicket,
  type Ticket,
  type TicketSide,
} from "@/lib/follow/follow-pages";
import { NAV_CITIES } from "@/lib/navigation/primary-nav";
import { fixtureWatchHref } from "@/lib/sports/events-path";
import {
  sortUpcomingFixtures,
  type UpcomingFixture,
} from "@/lib/sports/events-feed";
import { venueHubDirectoryLinks } from "@/lib/venues/hub";
import { getUpcomingFixtures } from "@/services/events";
import { getHomeStats, getRecommendedVenues } from "@/services/venueHub";
import type { VenueDetail } from "@/services/venues";

const pop = "#ff4d2e";
const WATCH_GUIDE =
  /bar|pub|watch|screen|rugby|soccer|football|cricket|f1|formula|springbok|derby|fan/i;

async function safe<T>(label: string, run: () => Promise<T>, fallback: T) {
  try {
    return await run();
  } catch (error) {
    console.error(`[watch-landing] ${label} failed`, error);
    return fallback;
  }
}

function ticketOf(fixture: UpcomingFixture): Ticket {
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

function showsSport(venue: VenueDetail): boolean {
  return venue.broadcasts.length > 0 || Boolean(venue.has_big_screens);
}

/** /watch: the sporty "home kit" landing for finding a bar showing the game. */
export async function WatchLanding() {
  const [rawFixtures, choices, pool, stats, guides] = await Promise.all([
    safe("fixtures", () => getUpcomingFixtures({ limit: 60 }), []),
    safe("activities", () => listWatchActivities(), []),
    safe(
      "venues",
      () => getRecommendedVenues({ locationSlug: null, limit: 60 }),
      [] as VenueDetail[],
    ),
    safe("stats", () => getHomeStats(), null),
    safe("guides", () => getTopGuides(12), []),
  ]);

  const fixtures = sortUpcomingFixtures(rawFixtures);
  const lead = fixtures.find((f) => f.featured) ?? fixtures[0] ?? null;
  const leadTicket = lead ? ticketOf(lead) : null;
  const tickets = fixtures.slice(0, 10).map(ticketOf);
  const later = fixtures
    .filter((f) => f !== lead)
    .slice(0, 3)
    .map(ticketOf);
  // Bars that list broadcasts first, then big-screen spots that aren't mainly
  // somewhere to play.
  const venues = pool
    .filter(showsSport)
    .map((venue, i) => ({ venue, i }))
    .sort(
      (a, b) =>
        Number(b.venue.broadcasts.length > 0) -
          Number(a.venue.broadcasts.length > 0) ||
        a.venue.sports.length - b.venue.sports.length ||
        a.i - b.i,
    )
    .slice(0, 6)
    .map(({ venue }) => venue);

  const sportCount = new Map<string, number>();
  const seriesCount = new Map<string, number>();
  for (const f of fixtures) {
    if (f.sportSlug)
      sportCount.set(f.sportSlug, (sportCount.get(f.sportSlug) ?? 0) + 1);
    if (f.series)
      seriesCount.set(f.series, (seriesCount.get(f.series) ?? 0) + 1);
  }
  const sports = choices
    .filter((c) => c.kind === "sport")
    .map((c) => ({ ...c, upcoming: sportCount.get(c.slug) ?? 0 }))
    .sort((a, b) => b.upcoming - a.upcoming || a.name.localeCompare(b.name))
    .slice(0, 6);
  const series = choices
    .filter((c) => c.kind === "series")
    .map((c) => ({ ...c, upcoming: seriesCount.get(c.slug) ?? 0 }))
    .sort((a, b) => b.upcoming - a.upcoming || a.name.localeCompare(b.name))
    .slice(0, 10);

  const watchGuides = guides
    .filter((g) => isGuideSlug(g.slug))
    .map((g, i) => ({ g, i, hit: WATCH_GUIDE.test(`${g.title} ${g.slug}`) }))
    .sort((a, b) => Number(b.hit) - Number(a.hit) || a.i - b.i)
    .map(({ g }) => g);

  return (
    <div style={{ background: k.bg, color: k.ink }} className="overflow-hidden">
      {/* HERO */}
      <section className="relative">
        <IconPattern
          color={k.ink}
          opacity={0.05}
          className="[mask-image:linear-gradient(90deg,black,transparent_55%)]"
        />
        <Confetti
          colors={[k.main, pop, k.ink]}
          count={10}
          seed={5}
          className="opacity-60 [mask-image:linear-gradient(90deg,black_0%,transparent_45%)]"
        />
        <div
          className={`${wrap} relative grid items-center gap-10 pt-10 pb-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:pt-14 lg:pb-20`}
        >
          <div className="relative z-10">
            <Pill>Watch</Pill>
            <h1
              className={`${kitType} mt-5 text-[3.6rem] leading-[0.82] sm:text-[6.5rem] xl:text-[7.25rem]`}
            >
              Catch <br className="hidden sm:inline" />
              the
              <br />
              <span className="relative inline-block px-3">
                <span
                  className="absolute inset-x-0 top-[12%] bottom-[8%] rounded-lg"
                  style={{ background: k.main }}
                />
                <span className="relative">game.</span>
              </span>
            </h1>
            <p className="mt-6 max-w-md text-lg font-semibold opacity-80">
              Bars, pubs and fan zones showing rugby, soccer, cricket and F1
              across South Africa, with kickoff times in SAST.
            </p>
            <div className="mt-7">
              <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
                Pick your city
              </span>
              <ul className="mt-3 flex flex-wrap gap-2">
                {NAV_CITIES.map((c, i) => (
                  <li key={c.slug}>
                    <TrackedCtaLink
                      href={c.watchHref}
                      ctaId="pick_city"
                      pageType="other"
                      slot="hero"
                      city={c.slug}
                      className="inline-flex min-h-11 -skew-x-12 items-center rounded-md px-4 transition-transform hover:-translate-y-0.5"
                      style={{
                        background: i === 0 ? k.main : k.alt,
                        color: i === 0 ? k.ink : k.altInk,
                      }}
                    >
                      <span className="inline-block skew-x-12 font-black uppercase italic">
                        {c.name}
                      </span>
                    </TrackedCtaLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Next big match */}
          <div className="relative">
            <Dots
              color={k.ink}
              className="-top-8 -left-8 h-32 w-40 opacity-25"
            />
            <div
              className="absolute top-5 -right-5 bottom-[-1.25rem] left-5 overflow-hidden rounded-[1.75rem]"
              style={{ background: k.main }}
            >
              <IconPattern color={k.ink} opacity={0.12} size={22} gap={48} />
            </div>
            <div
              className="relative overflow-hidden rounded-[1.75rem]"
              style={{ background: k.alt, color: k.altInk }}
            >
              {lead?.imageUrl ? (
                <>
                  <Image
                    src={lead.imageUrl}
                    alt=""
                    fill
                    priority
                    sizes="(min-width:1024px) 36rem, 100vw"
                    className="object-cover opacity-35"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#0b0f0c] via-[#0b0f0c]/80 to-[#0b0f0c]/30" />
                </>
              ) : (
                <IconPattern color={k.main} opacity={0.1} size={22} gap={50} />
              )}
              {leadTicket ? (
                <div className="relative p-5 sm:p-7">
                  <span className="truncate text-[11px] font-black tracking-widest uppercase opacity-70">
                    Big match
                    {leadTicket.competition
                      ? ` · ${leadTicket.competition}`
                      : ""}
                  </span>
                  <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
                    <Side side={leadTicket.home} />
                    <div className="flex flex-col items-center">
                      <span className={`${kitType} text-5xl sm:text-6xl`}>
                        {leadTicket.time}
                      </span>
                      <span className="text-xs font-bold uppercase opacity-70">
                        {leadTicket.day} {leadTicket.date}
                      </span>
                    </div>
                    {leadTicket.away ? (
                      <Side side={leadTicket.away} />
                    ) : (
                      <span />
                    )}
                  </div>
                  <TrackedCtaLink
                    href={leadTicket.href}
                    ctaId="big_match"
                    pageType="other"
                    slot="hero"
                    sport={lead?.sportSlug}
                    slug={lead?.slug}
                    className="mt-6 flex min-h-12 items-center justify-between rounded-full px-5 transition-transform hover:-translate-y-0.5"
                    style={{ background: k.main, color: k.ink }}
                  >
                    <span className="font-black uppercase italic">
                      {leadTicket.bars
                        ? `${leadTicket.bars} ${leadTicket.bars === 1 ? "bar" : "bars"} showing it`
                        : "Find a bar"}
                    </span>
                    <span className="font-black">→</span>
                  </TrackedCtaLink>
                  {later.length ? (
                    <ul className="mt-5 divide-y divide-dashed divide-white/20 border-t border-dashed border-white/20">
                      {later.map((t) => (
                        <li key={t.key}>
                          <Link
                            href={t.href}
                            className="flex items-center gap-3 py-3 text-sm hover:text-[var(--color-brand)]"
                          >
                            <span
                              className="h-6 w-1.5 shrink-0 rounded-full"
                              style={{
                                background: `linear-gradient(180deg, ${t.home.colour} 50%, ${(t.away ?? t.home).colour} 50%)`,
                              }}
                            />
                            <span className="min-w-0 flex-1 truncate font-black">
                              {t.away
                                ? `${t.home.name} v ${t.away.name}`
                                : t.title}
                            </span>
                            <span className="shrink-0 text-xs font-bold uppercase opacity-70">
                              {t.day} {t.time}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ) : (
                <div className="relative p-7">
                  <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
                    Big match
                  </span>
                  <p className={`${kitType} mt-2 text-4xl`}>
                    Fixtures coming soon
                  </p>
                  <p className="mt-2 text-sm font-semibold opacity-70">
                    Pick a city to see the bars near you.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className={`${wrap} pt-4`}>
        <Scoreboard
          stats={[
            [String(fixtures.length), "Games coming up"],
            [String(stats?.venues ?? venues.length), "Venues"],
            [String(stats?.suburbs ?? NAV_CITIES.length), "Areas"],
          ]}
        />
      </section>

      {/* ON THIS WEEK */}
      {tickets.length ? (
        <section className={`${wrap} relative pt-16`}>
          <Dots
            color={k.main}
            className="top-10 right-4 h-24 w-48 opacity-60"
          />
          <SectionHead
            title={
              <>
                On this
                <br />
                week
              </>
            }
            link={["All fixtures", "/events"]}
          />
          <TicketRail tickets={tickets} />
        </section>
      ) : null}

      {/* PICK YOUR SPORT */}
      {sports.length ? (
        <section
          className="relative mt-12 overflow-hidden py-16 sm:py-20"
          style={{ background: k.main, color: k.ink }}
        >
          <IconPattern color={k.ink} opacity={0.07} size={30} gap={72} />
          <Confetti
            colors={[k.ink, "#ffffff"]}
            count={12}
            seed={9}
            className="opacity-30"
          />
          <div className={`${wrap} relative`}>
            <h2 className={`${kitType} text-5xl leading-[0.85] sm:text-7xl`}>
              Pick your
              <br />
              sport
            </h2>
            <ul
              className={`mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 ${
                sports.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-6"
              }`}
            >
              {sports.map((s, i) => (
                <li
                  key={s.slug}
                  className={
                    sports.length % 2 && i === sports.length - 1
                      ? "max-sm:hidden"
                      : undefined
                  }
                >
                  <Link
                    href={intentPath("watch", s.slug)}
                    className="relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-2xl p-4 transition-transform hover:-translate-y-1.5"
                    style={{ background: k.alt, color: k.altInk }}
                  >
                    <span
                      className="absolute inset-0 opacity-[0.05]"
                      style={{
                        backgroundImage: `repeating-linear-gradient(-55deg, ${k.altInk} 0 14px, transparent 14px 28px)`,
                      }}
                    />
                    <span className="relative text-[11px] font-black tracking-widest uppercase opacity-70">
                      {s.upcoming
                        ? `${s.upcoming} ${s.upcoming === 1 ? "game" : "games"}`
                        : "Watch"}
                    </span>
                    <span
                      className={`${kitType} relative text-center text-7xl leading-none`}
                      style={{ color: i === 0 ? k.main : undefined }}
                    >
                      {jerseyNumber(i)}
                    </span>
                    <span
                      className={`${kitType} relative text-center leading-[0.95] ${
                        s.name.length > 8 ? "text-lg sm:text-xl" : "text-2xl"
                      }`}
                    >
                      {s.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* COMPETITIONS */}
      {series.length ? (
        <section className={`${wrap} pt-16`}>
          <SectionHead
            title="Competitions"
            note="Every bar showing your league or tournament."
          />
          <ul className="-mx-4 mt-8 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {series.map((s, i) => (
              <li key={s.slug} className="w-44 shrink-0 sm:w-auto">
                <Link
                  href={intentPath("watch", s.slug)}
                  className="relative flex h-full min-h-32 flex-col justify-between gap-4 overflow-hidden rounded-2xl p-4 transition-transform hover:-translate-y-1"
                  style={{
                    background: i === 0 ? k.alt : k.panel,
                    color: i === 0 ? k.altInk : k.ink,
                  }}
                >
                  {i === 0 ? (
                    <IconPattern
                      color={k.main}
                      opacity={0.09}
                      size={20}
                      gap={46}
                    />
                  ) : null}
                  <span className="relative text-[11px] font-black tracking-widest uppercase opacity-60">
                    {s.upcoming
                      ? `${s.upcoming} coming up`
                      : (s.sportSlug ?? "Series")}
                  </span>
                  <span
                    className={`${kitType} relative block text-2xl leading-[0.95]`}
                  >
                    {seriesShortName(s.name)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* CITIES */}
      <section className={`${wrap} pt-16`}>
        <SectionHead
          title={
            <>
              Home
              <br />
              ground
            </>
          }
          note="Every bar showing sport, city by city."
        />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {NAV_CITIES.map((c, i) => (
            <li key={c.slug}>
              <Link
                href={c.watchHref}
                className="relative flex h-full flex-col gap-1 overflow-hidden rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
                style={{
                  background: i % 2 ? k.panel : k.alt,
                  color: i % 2 ? k.ink : k.altInk,
                }}
              >
                <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
                  {stats?.cities[c.slug] ?? 0} venues
                </span>
                <span className={`${kitType} block text-3xl`}>{c.name}</span>
                <span
                  className="mt-4 w-fit -skew-x-12 rounded px-3 py-1 text-sm font-black uppercase"
                  style={{ background: k.main, color: k.ink }}
                >
                  <span className="inline-block skew-x-12">Find a bar →</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* POPULAR BARS */}
      {venues.length ? (
        <section className={`${wrap} pt-16`}>
          <SectionHead
            title={
              <>
                Crowd
                <br />
                favourites
              </>
            }
            note="Well-rated places to watch across South Africa."
          />
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {venues.map((venue) => (
              <VenueDirectoryCard
                key={venue._id}
                venue={venue}
                intent="watch"
              />
            ))}
          </div>
        </section>
      ) : null}

      <Suspense fallback={null}>
        <VenueHubFavouritesSlot />
      </Suspense>

      {/* GUIDES */}
      {guides.length ? (
        <section className={`${wrap} pt-16`}>
          <SectionHead
            title={
              <>
                Game
                <br />
                plan
              </>
            }
            link={["All guides", "/guides"]}
          />
          <GuideCards
            guides={watchGuides
              .map((g) => ({
                id: g._id,
                title: g.title.replace(/ \| LeagueSports$/, ""),
                href: guideHref(g.slug),
                imageUrl: safeSanityImageUrl(g.mainImage) ?? null,
              }))
              .slice(0, 3)}
          />
        </section>
      ) : null}

      {/* CTA */}
      <section className={`${wrap} pt-16 pb-16`}>
        <div
          className="relative overflow-hidden rounded-[2rem] px-8 py-12 sm:px-14"
          style={{ background: k.alt, color: k.altInk }}
        >
          <span
            className="absolute inset-y-0 right-0 w-1/2 translate-x-16 -skew-x-12 overflow-hidden opacity-90"
            style={{ background: k.main }}
          >
            <IconPattern color={k.ink} opacity={0.14} size={26} gap={60} />
          </span>
          <Confetti
            colors={[k.main, pop]}
            count={8}
            seed={13}
            className="opacity-70 [mask-image:linear-gradient(90deg,black,transparent_50%)]"
          />
          <div className="relative max-w-lg">
            <h2 className={`${kitType} text-5xl leading-[0.85] sm:text-6xl`}>
              Showing
              <br />
              the game?
            </h2>
            <p className="mt-3 font-semibold opacity-80">
              List your bar free and tell fans which matches you&apos;re
              screening.
            </p>
            <Link
              href="/claim"
              className="mt-6 inline-flex min-h-12 items-center rounded-full px-7"
              style={{ background: k.main, color: k.ink }}
            >
              <span className="font-black uppercase italic">
                Claim your venue →
              </span>
            </Link>
          </div>
        </div>
      </section>

      <VenueHubDirectories links={venueHubDirectoryLinks()} />
    </div>
  );
}

function Side({ side }: { side: TicketSide }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-2">
      <span
        className={`${kitType} flex h-16 w-16 items-center justify-center rounded-full text-xl text-white ring-2 ring-white/20 sm:h-20 sm:w-20 sm:text-2xl`}
        style={{ background: side.colour }}
      >
        {side.short}
      </span>
      <span className="max-w-full truncate text-sm font-black sm:text-base">
        {side.name}
      </span>
    </div>
  );
}
