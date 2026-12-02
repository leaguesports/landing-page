import { VenueSectionNav } from "@/app/venues/[venue]/_components/VenueSectionNav";
import { CoverageNotify } from "@/components/conversion/CoverageNotify";
import { IntentFaqSection } from "@/components/intent/IntentFaqSection";
import { WatchAreaFixtures, type WatchAreaFixtureBlock } from "@/components/intent/WatchAreaFixtures";
import { WatchAreaHero } from "@/components/intent/WatchAreaHero";
import {
  WatchAreaVenueGrid,
  type WatchAreaGridCard,
} from "@/components/intent/WatchAreaVenueGrid";
import { WatchCityFooter } from "@/components/intent/WatchCityFooter";
import { ThisWeekendStrip } from "@/components/specials/ThisWeekendStrip";
import type { IntentActivity } from "@/lib/intent/activity";
import type { IntentFaq } from "@/lib/intent/copy";
import type { IntentLocation } from "@/lib/intent/data";
import { intentPath } from "@/lib/intent/paths";
import { buildWatchFixtureFace } from "@/lib/intent/watch-fixture-card";
import {
  buildWatchHubModel,
  resolveWatchFixtureSelection,
  watchSiblingSportLinks,
  type WatchHubVenueInput,
} from "@/lib/intent/watch-hub";
import {
  watchEventsHref,
  watchRelatedGuideLink,
  watchRelatedGuides,
  watchScreeningEmptyBody,
  watchScreeningEmptyCopy,
} from "@/lib/intent/watch-screenings";
import {
  groupWatchAreaFixtureVenues,
  matchWatchAreaFixture,
  venuesForWatchAreaFixture,
} from "@/lib/intent/watch-area";
import { decorateScreeningGroups } from "@/lib/events/screening-venues";
import { scoreboardHeroImage } from "@/lib/venues/gallery";
import { venuePlayPlace } from "@/lib/venues/page-template";
import { sanityImageUrl } from "@/lib/venues/photo";
import { buildWeekendStrip, type AreaScreening } from "@/lib/specials/weekend";
import type { VenueSpecial } from "@/sanity/schemaTypes/special";
import type { UpcomingFixture } from "@/lib/sports/events-feed";
import type { FeaturedHomeVenue } from "@/lib/venues/featured-home";
import type { VenueDetail } from "@/services/venues";
import Link from "next/link";

function watchHubPhoto(venue: VenueDetail): string | null {
  const image = venue.hero_image;
  if (!image || typeof image !== "object") return null;
  if (!(image as { asset?: unknown }).asset) return null;
  return sanityImageUrl(image, { width: 112, height: 112 }) ?? null;
}

function toWatchHubVenue(venue: VenueDetail): WatchHubVenueInput {
  return {
    id: venue._id,
    name: venue.name,
    slug: venue.slug,
    suburb: venue.address.suburb?.trim() ?? "",
    latitude: typeof venue.latitude === "number" ? venue.latitude : null,
    longitude: typeof venue.longitude === "number" ? venue.longitude : null,
    photoSrc: watchHubPhoto(venue),
    hasScreens: Boolean(venue.has_big_screens),
    hasLiveAudio: Boolean(venue.has_live_audio),
    hasOutdoor: Boolean(venue.has_outdoor_area),
    setupTags: (venue.upcoming_screenings ?? []).flatMap((item) => item.setupTags ?? []),
    cmsHook: null,
    broadcasts: venue.broadcasts ?? [],
    upcoming_screenings: venue.upcoming_screenings ?? [],
  };
}

function sportChips(
  venue: VenueDetail,
  fallback: { slug: string; name: string } | null,
): FeaturedHomeVenue["sports"] {
  const from = (items: { name?: string | null; slug?: string | null }[]) =>
    items.flatMap((item) => {
      const name = item.name?.trim() ?? "";
      const slug = item.slug?.trim() || name.toLowerCase().replace(/\s+/g, "-");
      if (!name || !slug) return [];
      return [{ slug, name }];
    });
  const sports = from(venue.sports);
  const broadcasts = from(venue.broadcasts);
  const chips = (sports.length > 0 ? sports : broadcasts).slice(0, 3);
  if (chips.length > 0) return chips;
  return fallback ? [fallback] : [];
}

function detailToCard(
  venue: VenueDetail,
  sport: { slug: string; name: string } | null,
): FeaturedHomeVenue {
  const image = scoreboardHeroImage(venue);
  const imageUrl = image ? (sanityImageUrl(image, { width: 960, height: 600 }) ?? "") : "";
  const fromGallery = image === venue.gallery?.[0]?.image;
  return {
    slug: venue.slug,
    name: venue.name,
    place: venuePlayPlace(venue.address) || null,
    sports: sportChips(venue, sport),
    imageUrl,
    imageAlt: (fromGallery ? venue.gallery?.[0]?.alt : venue.name) || venue.name,
    bookingUrl: venue.bookingUrl ?? null,
    website: venue.website ?? null,
    phone: venue.phone ?? null,
    whatsapp: venue.whatsapp ?? null,
  };
}

function areaScreenings(venues: readonly VenueDetail[]): AreaScreening[] {
  return venues.flatMap((venue) =>
    (venue.upcoming_screenings ?? []).flatMap((item) => {
      const title = item.title?.trim() ?? "";
      if (!title) return [];
      return [{ venueSlug: venue.slug, title, startsAt: item.startsAt ?? null }];
    }),
  );
}

export function WatchSportAreaPage({
  heading,
  activity,
  location,
  distanceCityTitle,
  venues,
  fixtures,
  fixtureCards,
  specials,
  citySports,
  introParagraphs,
  faqs,
  jsonLd,
  sourcePage,
  initialFixture,
  usedCityFallback,
  fallbackSuburb,
  fallbackCity,
  guideCitySlug,
  guideCityTitle,
}: {
  heading: string;
  activity: IntentActivity;
  location: IntentLocation;
  distanceCityTitle: string;
  venues: VenueDetail[];
  fixtures: UpcomingFixture[];
  fixtureCards: FeaturedHomeVenue[];
  specials: VenueSpecial[];
  citySports: { slug: string; name: string }[];
  introParagraphs: string[];
  faqs: IntentFaq[];
  jsonLd: unknown;
  sourcePage: string;
  initialFixture: string | null;
  usedCityFallback: boolean;
  fallbackSuburb: string | null;
  fallbackCity: string | null;
  guideCitySlug: string;
  guideCityTitle: string;
}) {
  const now = new Date();
  const sportChip =
    activity.sportSlug && activity.name
      ? { slug: activity.sportSlug, name: activity.name }
      : null;
  const model = buildWatchHubModel({
    venues: venues.map(toWatchHubVenue),
    fixtures,
    sportSlug: activity.sportSlug,
    now,
  });
  const localVenues = venues.map((venue) => ({
    slug: venue.slug,
    name: venue.name,
    area: venue.address.city?.trim() || location.title,
  }));
  const cardBySlug = new Map<string, FeaturedHomeVenue>();
  for (const card of fixtureCards) cardBySlug.set(card.slug, card);
  for (const venue of venues) {
    const local = detailToCard(venue, sportChip);
    const fetched = cardBySlug.get(venue.slug);
    cardBySlug.set(
      venue.slug,
      fetched
        ? {
            ...local,
            ...fetched,
            sports: fetched.sports.length > 0 ? fetched.sports : local.sports,
            imageUrl: fetched.imageUrl || local.imageUrl,
            imageAlt: fetched.imageAlt || local.imageAlt,
            place: fetched.place || local.place,
            bookingUrl: fetched.bookingUrl ?? local.bookingUrl ?? null,
            website: fetched.website ?? local.website ?? null,
            phone: fetched.phone ?? local.phone ?? null,
            whatsapp: fetched.whatsapp ?? local.whatsapp ?? null,
          }
        : local,
    );
  }

  const fixtureBlocks: WatchAreaFixtureBlock[] = model.fixtureRows.map((row) => {
    const match = matchWatchAreaFixture(fixtures, row.key);
    const refs = venuesForWatchAreaFixture({
      fixture: match,
      localVenueSlugs: row.venueSlugs,
      localVenues,
    });
    const names: Record<string, string> = {};
    for (const ref of refs) names[ref.slug] = ref.name;
    const groups = decorateScreeningGroups(
      groupWatchAreaFixtureVenues(refs, match?.hostVenue?.slug).map((group) => ({
        area: group.area,
        venues: group.venues.map((ref) => {
          return (
            cardBySlug.get(ref.slug) ?? {
              slug: ref.slug,
              name: ref.name,
              place: ref.area === "Other" ? null : ref.area,
              sports: sportChip ? [sportChip] : [],
              imageUrl: "",
              imageAlt: ref.name,
            }
          );
        }),
      })),
      {
        slug: match?.slug || row.eventSlug || row.key,
        title: row.title,
        startsAt: row.startsAt,
      },
      specials,
      now,
    );
    return {
      key: row.key,
      title: row.title,
      slug: match?.slug ?? row.eventSlug,
      kickoffLabel: row.kickoffLabel,
      competition: row.competition,
      sportSlug: row.sportSlug ?? activity.sportSlug,
      face: buildWatchFixtureFace({
        title: row.title,
        startsAt: row.startsAt,
        teams: match?.teams,
        venueSlugs: refs.map((ref) => ref.slug),
        venueNames: names,
      }),
      groups,
    };
  });

  const grid: WatchAreaGridCard[] = venues.map((venue) => ({
    ...detailToCard(venue, sportChip),
    suburb: venue.address.suburb?.trim() ?? "",
    hasBigScreen: venue.has_big_screens === true,
    hasFood: venue.has_food_menu === true,
  }));
  const siblings = watchSiblingSportLinks({
    citySlug: guideCitySlug,
    cityTitle: guideCityTitle,
    sports: citySports,
    currentSportSlug: activity.sportSlug,
  });
  const guide = watchRelatedGuideLink(activity.sportSlug, guideCitySlug);
  const sectionTabs = [
    fixtureBlocks.length > 0 ? { id: "fixtures", label: "Fixtures" } : null,
    { id: "venues", label: "Venues" },
    introParagraphs.length > 0 ? { id: "about", label: "About" } : null,
    faqs.length > 0 ? { id: "questions", label: "Questions" } : null,
  ].filter((tab): tab is { id: string; label: string } => tab !== null);

  return (
    <div className="min-h-screen bg-white pb-24 text-zinc-950" data-watch-area="sport">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <WatchAreaHero
        heading={heading}
        sportName={activity.name}
        sportSlug={activity.sportSlug}
        seriesSlug={activity.slug}
        areaName={location.title}
        venueCount={venues.length}
        fixtureCount={fixtureBlocks.length}
        crumbs={[
          { name: "Watch", path: intentPath("watch") },
          { name: activity.name, path: intentPath("watch", activity.slug) },
          { name: location.title, path: sourcePage },
        ]}
      />
      <ThisWeekendStrip
        surface="light"
        cards={buildWeekendStrip({
          fixtures,
          areaVenueSlugs: new Set(venues.map((venue) => venue.slug)),
          areaScreenings: areaScreenings(venues),
          specials,
          now,
          sportSlug: activity.sportSlug,
        })}
      />
      <VenueSectionNav tabs={sectionTabs} label="Watch sections" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {usedCityFallback && venues.length > 0 ? (
          <p className="mb-8 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-relaxed text-zinc-800">
            No venues found directly in{" "}
            <span className="font-medium text-zinc-950">{fallbackSuburb ?? "this suburb"}</span>{" "}
            yet. Showing top matches in nearby{" "}
            <span className="font-medium text-zinc-950">{fallbackCity ?? distanceCityTitle}</span>.
          </p>
        ) : null}

        <section id="fixtures" className="scroll-mt-40" aria-labelledby="fixtures-title">
          {fixtureBlocks.length > 0 ? (
            <>
              <h2 id="fixtures-title" className="font-display text-3xl tracking-wide text-zinc-950">
                Upcoming fixtures
              </h2>
              <div className="mt-5">
                <WatchAreaFixtures
                  fixtures={fixtureBlocks}
                  initialFixtureKey={resolveWatchFixtureSelection(
                    model.fixtureRows,
                    initialFixture,
                  )}
                />
              </div>
            </>
          ) : (
            <>
              <h2 id="fixtures-title" className="font-display text-3xl tracking-wide text-zinc-950">
                {watchScreeningEmptyCopy(activity.name)}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600">
                {watchScreeningEmptyBody(activity.name, location.title, venues.length)}
              </p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium">
                <Link
                  href={watchEventsHref(activity.sportSlug)}
                  className="text-emerald-800 hover:text-zinc-950"
                >
                  Browse Events
                </Link>
                {guide ? (
                  <Link href={guide.href} className="text-emerald-800 hover:text-zinc-950">
                    {guide.label}
                  </Link>
                ) : null}
                {siblings[0] ? (
                  <Link href={siblings[0].href} className="text-emerald-800 hover:text-zinc-950">
                    {siblings[0].label}
                  </Link>
                ) : null}
              </div>
            </>
          )}
        </section>

        <section id="venues" className="mt-12 scroll-mt-40 border-t border-zinc-200 pt-8">
          {grid.length > 0 ? (
            <WatchAreaVenueGrid
              venues={grid}
              heading={`${activity.name} venues in ${location.title}`}
            />
          ) : (
            <div>
              <h2 className="font-display text-3xl tracking-wide text-zinc-950">
                {activity.name} venues in {location.title}
              </h2>
              <p className="mt-3 text-sm text-zinc-600">No watch venues in {location.title} yet.</p>
              <div className="mt-4">
                <CoverageNotify
                  sport={activity.sportSlug}
                  sportName={activity.name}
                  city={location.slug}
                  cityName={location.title}
                  sourcePage={sourcePage}
                  pageType="watch_city_sport"
                  trackFallbackOnView
                  tone="light"
                />
              </div>
            </div>
          )}
        </section>

        {introParagraphs.length > 0 ? (
          <section id="about" className="mt-12 scroll-mt-40 border-t border-zinc-200 pt-8">
            <h2 className="font-display text-3xl tracking-wide text-zinc-950">About</h2>
            <div className="mt-4 max-w-3xl space-y-4 text-base leading-relaxed text-zinc-700">
              {introParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        ) : null}
      </div>
      <WatchCityFooter
        surface="light"
        relatedGuides={watchRelatedGuides(activity.sportSlug, guideCitySlug)}
        siblings={siblings}
      />
      <IntentFaqSection intent="watch" faqs={faqs} surface="light" />
    </div>
  );
}
