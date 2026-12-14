import { ConversionKit } from "@/components/conversion/ConversionKit";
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
import { watchFixtureFill, watchFixtureSides, type WatchFixtureSide } from "@/lib/intent/watch-fixture-card";
import { googleCalendarHref } from "@/lib/events/calendar-link";
import { getSiteBaseUrl } from "@/lib/site-url";
import { CalendarPlus, Tv } from "lucide-react";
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
import type { FixtureFaq, UpcomingFixture } from "@/lib/sports/events-feed";
import Link from "next/link";

const HEADER_FACTS = new Set(["Host", "Circuit", "Broadcast"]);

function TeamBlock({ side, role }: { side: WatchFixtureSide; role: "home" | "away" }) {
  return (
    <span className="flex min-w-0 flex-col items-center gap-2 text-center">
      <span
        aria-hidden
        className="h-12 w-12 rounded-full border border-black/10 sm:h-16 sm:w-16"
        style={{ backgroundColor: watchFixtureFill(side.primaryColour, role) }}
      />
      <span className="text-sm font-semibold text-zinc-950 sm:text-base">{side.name}</span>
    </span>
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
  const related = internalLinks.filter((link) => link.kind === "guide" || link.kind === "fixture");
  const headerFacts = profile.facts.filter((fact) => HEADER_FACTS.has(fact.label));
  const crumbs = [
    { name: "Home", path: "/" },
    { name: sport ? `${sport} fixtures` : "Events", path: listHref },
    { name: profile.shortName, path: `/events/${fixture.slug}` },
  ];
  const sides = watchFixtureSides({ title: fixture.title, teams: fixture.teams });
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
    related.length > 0 ? { id: "more", label: "More" } : null,
  ].filter((tab): tab is { id: string; label: string } => tab !== null);

  return (
    <div className="min-h-screen bg-white pb-24 text-zinc-950">
      <DeepLinkLand pageType="event" sport={fixture.sportSlug} slug={fixture.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article>
        <header className="border-b border-zinc-100">
          <div className="mx-auto max-w-5xl px-4 pt-6 pb-8 sm:px-6 sm:pt-10 lg:px-8">
            <nav aria-label="Breadcrumb" className="text-sm text-zinc-500">
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {crumbs.map((crumb, index) => {
                  const last = index === crumbs.length - 1;
                  return (
                    <li key={crumb.path} className="flex items-center gap-2">
                      {index > 0 ? <span aria-hidden>/</span> : null}
                      {last ? (
                        <span className="text-zinc-800">{profile.shortName}</span>
                      ) : (
                        <Link href={crumb.path} className="hover:text-zinc-950">
                          {crumb.name}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>

            <p className={`mt-6 text-xs font-semibold tracking-[0.08em] uppercase ${voice.accentClass}`}>
              {profile.eyebrow}
            </p>
            <h1 className="mt-2 font-display text-3xl leading-tight text-zinc-950 sm:text-5xl">
              {profile.shortName}
            </h1>

            {sides.home && sides.away ? (
              <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-4 rounded-3xl bg-zinc-50 px-4 py-6 sm:px-8">
                <TeamBlock side={sides.home} role="home" />
                <div className="flex flex-col items-center gap-1 text-center">
                  <span className="text-xs text-zinc-500">{voice.startLabel}</span>
                  <span className="font-display text-2xl font-extrabold tabular-nums sm:text-4xl">
                    {kickoffLabel ?? "TBC"}
                  </span>
                </div>
                <TeamBlock side={sides.away} role="away" />
              </div>
            ) : kickoffLabel ? (
              <p className="mt-3 text-base text-zinc-700">
                <span className="font-semibold text-zinc-900">{voice.startLabel}</span>
                <span className="text-zinc-400"> · </span>
                {kickoffLabel}
              </p>
            ) : null}

            {headerFacts.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {headerFacts.map((fact) => (
                  <li
                    key={fact.label}
                    className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 text-sm text-zinc-700"
                  >
                    {fact.label === "Broadcast" ? <Tv className="h-4 w-4" aria-hidden /> : null}
                    <span className="sr-only">{fact.label === "Host" ? voice.hostLabel : fact.label}: </span>
                    {fact.href ? (
                      <Link href={fact.href} className="font-medium text-zinc-900 hover:text-emerald-800">
                        {fact.value}
                      </Link>
                    ) : (
                      fact.value
                    )}
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center gap-2">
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
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-950"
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
              <section id="where-to-watch" className="scroll-mt-40" aria-labelledby="watch-title">
                <h2 id="watch-title" className="font-display text-3xl tracking-wide text-zinc-950">
                  Where to watch
                </h2>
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
                          specialMatchesFixtureVenue(special, fixture, venue.slug, new Date()),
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
                      <p className="mt-4 text-sm text-zinc-600">
                        <Link href={watchAllHref} className="font-medium text-zinc-950 hover:text-emerald-800">
                          {moreVenueCount} more venue{moreVenueCount === 1 ? "" : "s"}
                        </Link>{" "}
                        screening this.
                      </p>
                    ) : null}
                  </>
                ) : (
                  <div className="mt-4">
                    <p className="text-base leading-relaxed text-zinc-700">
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

          <FixtureIntroSection title={profile.headings.about} intro={intro} localAngle={localAngle} />
          <FixtureFaqSection title={profile.headings.questions} faqs={editorialFaqs} />
          <FixtureInternalLinks links={related} heading={moreLabel} />
        </div>
      </article>
    </div>
  );
}
