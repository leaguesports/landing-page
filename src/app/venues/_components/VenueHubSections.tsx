import {
  formatFixtureWhen,
  type UpcomingFixture,
} from "@/lib/sports/events-feed";
import { fixtureWatchHref } from "@/lib/sports/events-path";
import type { FollowedVenue } from "@/lib/venues/follow";
import {
  VENUE_HUB_FAVOURITES_EMPTY,
  type VenueHubDirectoryLink,
  type VenueHubOnNowCard,
  type VenueFinderLink,
} from "@/lib/venues/hub";
import type { VenueDetail } from "@/services/venues";
import {
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Heart,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { VenueDirectoryCard } from "./VenueDirectoryCard";
import { VenueHubTrackedLink } from "./VenueHubTrackedLink";
import { KitBackdrop } from "@/components/decor/KitBackdrop";

function SectionFrame({
  id,
  label,
  title,
  description,
  action,
  children,
}: {
  id: string;
  label: string;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-28 border-t border-zinc-100 px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="kit-pill mb-3">
              {label}
            </p>
            <h2 className="font-display kit text-4xl text-zinc-950 sm:text-5xl">
              {title}
            </h2>
            {description ? (
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                {description}
              </p>
            ) : null}
          </div>
          {action}
        </div>
        {children}
      </div>
    </section>
  );
}

export function VenueHubOnNow({ cards }: { cards: VenueHubOnNowCard[] }) {
  if (cards.length === 0) return null;

  return (
    <SectionFrame
      id="on-now"
      label="On now"
      title="Venues with something on"
      description="Screenings in the next couple of days — venue plus what’s playing."
      action={
        <Link
          href="/events"
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-sky-800 hover:text-sky-900"
        >
          See all fixtures
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const when = formatFixtureWhen(card.startsAt);
          return (
            <article
              key={`${card.venueSlug}-${card.fixtureSlug}`}
              className="flex flex-col rounded-3xl border border-zinc-200 bg-white p-5"
            >
              <h3 className="text-lg font-medium text-zinc-950">
                {card.venueName}
              </h3>
              {card.city ? (
                <p className="mt-2 flex items-center gap-1.5 text-sm text-zinc-500">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  {card.city}
                </p>
              ) : null}
              <p className="mt-3 inline-flex items-start gap-1.5 text-sm text-sky-800">
                <CalendarDays
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden
                />
                <span>
                  {card.fixtureTitle}
                  {when ? ` · ${when}` : ""}
                </span>
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <VenueHubTrackedLink
                  href={`/events/${card.fixtureSlug}`}
                  ctaId="find_screening"
                  sport={card.sportSlug}
                  city={card.city}
                  slug={card.fixtureSlug}
                  className="inline-flex min-h-10 items-center justify-center rounded-full bg-zinc-950 px-4 text-sm font-semibold text-white transition-colors hover:bg-sky-400 hover:text-zinc-950"
                >
                  Where to watch
                </VenueHubTrackedLink>
                <VenueHubTrackedLink
                  href={`/venues/${card.venueSlug}`}
                  ctaId="open_venue"
                  sport={card.sportSlug}
                  city={card.city}
                  slug={card.venueSlug}
                  className="inline-flex min-h-10 items-center justify-center rounded-full border border-zinc-200 px-4 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-800 hover:text-white"
                >
                  Open venue
                </VenueHubTrackedLink>
              </div>
            </article>
          );
        })}
      </div>
    </SectionFrame>
  );
}

export function VenueHubEventTiles({
  fixtures,
  sportSlug,
}: {
  fixtures: UpcomingFixture[];
  sportSlug: string | null;
}) {
  if (fixtures.length === 0) return null;

  return (
    <SectionFrame
      id="fixtures"
      label="Fixtures"
      title={
        sportSlug
          ? `What’s on for ${sportSlug.replace(/-/g, " ")}`
          : "Upcoming fixtures"
      }
      description="Tap a fixture for detail and where to watch."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fixtures.map((item) => {
          const when = formatFixtureWhen(item.startsAt);
          const href = fixtureWatchHref(item);
          return (
            <VenueHubTrackedLink
              key={item.slug}
              href={href}
              ctaId="open_fixture"
              sport={item.sportSlug}
              slug={item.slug}
              className="group rounded-3xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-400"
            >
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-700">
                {item.sportSlug?.replace(/-/g, " ") ?? "Fixture"}
                {when ? ` · ${when}` : ""}
              </p>
              <h3 className="font-display text-2xl tracking-wide text-zinc-950 transition-colors group-hover:text-emerald-700">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-zinc-600">
                {item.venues.length > 0
                  ? `${item.venues.length} venue${item.venues.length === 1 ? "" : "s"} screening`
                  : "Find where to watch"}
              </p>
            </VenueHubTrackedLink>
          );
        })}
      </div>
    </SectionFrame>
  );
}

export function VenueHubRecommended({
  venues,
  cityLabel,
  intent = null,
}: {
  venues: VenueDetail[];
  cityLabel: string | null;
  intent?: "watch" | "play" | null;
}) {
  if (venues.length === 0) return null;
  const noun =
    intent === "watch"
      ? "places to watch"
      : intent === "play"
        ? "places to play"
        : "places";

  return (
    <SectionFrame
      id="recommended"
      label="Recommended"
      title={cityLabel ? `Popular in ${cityLabel}` : "Popular nationwide"}
      description={
        cityLabel
          ? `Well-rated ${noun} in ${cityLabel}. Pick a sport above to see every venue.`
          : `Well-rated ${noun} across South Africa. Pick a city above to narrow it down.`
      }
    >
      <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:gap-y-8 md:grid-cols-2 lg:grid-cols-3">
        {venues.map((venue) => (
          <VenueDirectoryCard key={venue._id} venue={venue} intent={intent} />
        ))}
      </div>
    </SectionFrame>
  );
}

export function VenueHubFavourites({
  signedIn,
  venues,
}: {
  signedIn: boolean;
  venues: FollowedVenue[];
}) {
  if (!signedIn) return null;

  return (
    <SectionFrame
      id="favourites"
      label="Favourites"
      title="Venues you follow"
      description="Pinned from venue follow — the same list as your hub."
    >
      {venues.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-200 bg-white px-5 py-10 text-center">
          <Heart className="mx-auto mb-3 h-8 w-8 text-zinc-500" aria-hidden />
          <p className="text-sm text-zinc-600">{VENUE_HUB_FAVOURITES_EMPTY}</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {venues.map((venue) => (
            <li key={venue.id}>
              <Link
                href={`/venues/${venue.slug}`}
                className="flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3 transition-colors hover:border-zinc-400"
              >
                <span className="text-sm font-medium text-zinc-950">
                  {venue.name}
                </span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-zinc-500"
                  aria-hidden
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SectionFrame>
  );
}

export function VenueHubDirectories({
  links,
}: {
  links: VenueHubDirectoryLink[];
}) {
  const intent = links.filter((link) => link.group === "intent");
  const cities = links.filter((link) => link.group === "cities");
  const sports = links.filter((link) => link.group === "sports");

  return (
    <section
      id="directories"
      className="border-t border-zinc-100 px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <p className="kit-pill mb-3">
          Browse
        </p>
        <h2 className="font-display kit text-4xl text-zinc-950 sm:text-5xl">
          Every sport and city
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-600">
          Jump straight to a Watch or Play page for any sport or city.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          {intent.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-zinc-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-brand)]"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="mt-10">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Cities
          </h3>
          <ul className="flex flex-wrap gap-2">
            {cities.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-10 items-center rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Sports
          </h3>
          <ul className="flex flex-wrap gap-2">
            {sports.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-10 items-center rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const FINDER_COPY = {
  play: {
    eyebrow: "Play",
    title: "Find a place to play",
    lede: "Courts, clubs, ranges and tracks across South Africa. Pick a sport or a city to start.",
  },
  watch: {
    eyebrow: "Watch",
    title: "Find a place to watch",
    lede: "Sports bars and fan zones showing the game. Pick a sport or a city to start.",
  },
} as const;

/** Where the Play / Watch switch lands. Both render FinderLanding. */
export const FINDER_HOME = {
  play: "/play",
  watch: "/watch",
} as const;

/** Finder hero for /venues: Watch/Play switch, sport tiles and city chips. */
export function VenueFinderHero({
  intent,
  sports,
  cities,
  activeCity,
  series = [],
}: {
  intent: "watch" | "play";
  sports: VenueFinderLink[];
  cities: VenueFinderLink[];
  activeCity: string | null;
  /** Watch only: series and championships, shown as chips. */
  series?: VenueFinderLink[];
}) {
  const copy = FINDER_COPY[intent];
  return (
    <section className="relative overflow-hidden border-b border-zinc-100 bg-white px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <KitBackdrop />
      <div className="relative mx-auto max-w-7xl">
        <div className="inline-flex rounded-full bg-zinc-100 p-1">
          {(["play", "watch"] as const).map((option) => (
            <Link
              key={option}
              href={FINDER_HOME[option]}
              aria-current={option === intent ? "page" : undefined}
              className={`inline-flex min-h-10 items-center rounded-full px-5 text-sm font-black uppercase italic transition-colors ${
                option === intent
                  ? "bg-zinc-950 text-white"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              {FINDER_COPY[option].eyebrow}
            </Link>
          ))}
        </div>
        <h1 className="mt-6 font-display kit text-5xl text-zinc-950 sm:text-7xl">
          {copy.title}
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg">
          {copy.lede}
        </p>

        <h2 className="mt-10 font-display kit text-2xl text-zinc-950">
          Pick your sport
        </h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {sports.map((sport, index) => (
            <li key={sport.slug}>
              <Link
                href={sport.href}
                className="group relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-2xl bg-[#0b0f0c] p-3.5 text-white transition-transform hover:-translate-y-1"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 opacity-[0.05]"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(-55deg, #fff 0 14px, transparent 14px 28px)",
                  }}
                />
                <span className="relative flex items-center justify-between">
                  <span className="font-display kit text-3xl text-[var(--color-brand)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <ChevronRight
                    className="h-4 w-4 text-white/50 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
                <span className="relative font-display kit text-xl">
                  {sport.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {series.length > 0 ? (
          <>
            <h2 className="mt-8 font-display kit text-2xl text-zinc-950">
              Series
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {series.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-10 items-center rounded-full bg-zinc-100 px-4 text-sm font-black text-zinc-950 uppercase italic transition-colors hover:bg-[var(--color-brand)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        <h2 className="mt-8 font-display kit text-2xl text-zinc-950">
          Cities
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {cities.map((city) => {
            const active = city.slug === activeCity;
            return (
              <li key={city.slug}>
                <Link
                  href={city.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-10 items-center rounded-full px-4 text-sm font-black uppercase italic transition-colors ${
                    active
                      ? "bg-[var(--color-brand)] text-zinc-950"
                      : "bg-zinc-950 text-white hover:bg-[var(--color-brand)] hover:text-zinc-950"
                  }`}
                >
                  {city.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
