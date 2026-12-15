import { FeaturedVenueCard } from "@/components/venues/FeaturedVenueCard";
import {
  buildWatchFixtureFace,
  formatWatchFixtureDateStamp,
  watchFixtureFill,
  type WatchFixtureSide,
} from "@/lib/intent/watch-fixture-card";
import { NAV_CITIES } from "@/lib/navigation/primary-nav";
import { fixtureWatchHref } from "@/lib/sports/events-path";
import {
  sortUpcomingFixtures,
  type UpcomingFixture,
} from "@/lib/sports/events-feed";
import type { FeaturedHomeVenue } from "@/lib/venues/featured-home";
import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

const COMING_UP_LIMIT = 5;

const BROWSE_SPORTS = [
  { label: "Rugby", href: "/watch/rugby" },
  { label: "Soccer", href: "/watch/soccer" },
  { label: "Cricket", href: "/watch/cricket" },
  { label: "Motorsport", href: "/watch/motorsport" },
  { label: "Padel", href: "/venues?sport=padel" },
  { label: "Golf", href: "/venues?sport=golf" },
  { label: "Tennis", href: "/venues?sport=tennis" },
] as const;

const BROWSE_COMPETITIONS = [
  { label: "Premier League", href: "/watch/premier-league" },
  { label: "Six Nations", href: "/watch/six-nations" },
  { label: "Formula 1", href: "/watch/f1" },
  { label: "MotoGP", href: "/watch/moto-gp" },
] as const;

const PLAY_TILES = [
  { label: "Padel", sport: "padel", className: "bg-sky-50 text-sky-950" },
  { label: "Golf", sport: "golf", className: "bg-emerald-50 text-emerald-950" },
  { label: "Tennis", sport: "tennis", className: "bg-amber-50 text-amber-950" },
  {
    label: "Squash",
    sport: "squash",
    className: "bg-violet-50 text-violet-950",
  },
] as const;

export type HomeGuideCard = {
  id: string;
  href: string;
  title: string;
  label: string | null;
  imageUrl: string | null;
};

/** "FRI 15 JAN" → "Fri 15 Jan" */
function dateLabel(startsAt: string | null): string | null {
  if (!startsAt) return null;
  const stamp = formatWatchFixtureDateStamp(startsAt);
  if (!stamp) return null;
  return stamp
    .toLowerCase()
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

function fixtureFace(fixture: UpcomingFixture) {
  const venueNames: Record<string, string> = {};
  for (const venue of fixture.venues) venueNames[venue.slug] = venue.name;
  return buildWatchFixtureFace({
    title: fixture.title,
    startsAt: fixture.startsAt ?? "",
    teams: fixture.teams,
    venueSlugs: fixture.venues.map((venue) => venue.slug),
    venueNames,
  });
}

function TeamDot({
  side,
  role,
  size,
}: {
  side: WatchFixtureSide;
  role: "home" | "away";
  size: string;
}) {
  return (
    <span
      aria-hidden
      className={`inline-block shrink-0 rounded-full border border-black/10 ${size}`}
      style={{ backgroundColor: watchFixtureFill(side.primaryColour, role) }}
    />
  );
}

function venueCountLabel(count: number): string {
  if (count === 0) return "Notify me";
  return `${count} bar${count === 1 ? "" : "s"}`;
}

function SectionHeading({
  title,
  href,
  linkLabel,
}: {
  title: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h2 className="font-display text-2xl text-zinc-950 sm:text-3xl">
        {title}
      </h2>
      <Link
        href={href}
        className="shrink-0 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
      >
        {linkLabel}
      </Link>
    </div>
  );
}

function Chip({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="inline-flex min-h-10 items-center rounded-full border border-zinc-200 bg-white px-4 text-sm font-medium whitespace-nowrap text-zinc-900 transition-colors hover:border-zinc-950"
      >
        {children}
      </Link>
    </li>
  );
}

function BrowseRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <p className="w-32 shrink-0 text-xs font-semibold tracking-[0.06em] text-zinc-500 uppercase">
        {label}
      </p>
      <ul className="flex flex-wrap gap-2">{children}</ul>
    </div>
  );
}

function HomeHero() {
  return (
    <section className="relative overflow-hidden bg-[#0c0f0c] text-white">
      <Image
        src="/images/home-hero.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-[center_30%]"
      />
      <div className="absolute inset-0 bg-[#080b09]/70" />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-5 px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <p className="text-xs font-semibold tracking-[0.08em] text-[var(--color-brand)] uppercase sm:text-sm">
          South Africa&apos;s sport finder
        </p>
        <h1 className="max-w-3xl font-display text-4xl leading-[1.05] font-extrabold sm:text-6xl">
          Find where the game is on. Find where to play.
        </h1>
        <form
          action="/venues"
          method="get"
          className="flex max-w-2xl flex-wrap items-center gap-2 rounded-2xl bg-white p-2 text-zinc-950"
        >
          <fieldset className="flex rounded-xl bg-zinc-100 p-1">
            <legend className="sr-only">Watch or play</legend>
            {(["watch", "play"] as const).map((intent) => (
              <label
                key={intent}
                className="relative inline-flex min-h-10 cursor-pointer items-center rounded-lg px-4 text-sm font-semibold text-zinc-600 has-[:checked]:bg-zinc-950 has-[:checked]:text-white"
              >
                <input
                  type="radio"
                  name="intent"
                  value={intent}
                  defaultChecked={intent === "watch"}
                  className="sr-only"
                />
                {intent === "watch" ? "Watch" : "Play"}
              </label>
            ))}
          </fieldset>
          <label className="flex min-w-[12rem] flex-1 items-center gap-2 px-2">
            <Search className="h-5 w-5 shrink-0 text-zinc-500" aria-hidden />
            <span className="sr-only">Search</span>
            <input
              name="q"
              type="search"
              placeholder="Team, match, sport or venue"
              className="min-h-11 w-full bg-transparent text-base text-zinc-950 outline-none placeholder:text-zinc-500"
            />
          </label>
          <button
            type="submit"
            className="min-h-12 rounded-xl bg-[var(--color-brand)] px-6 text-[15px] font-bold text-[#0b0f0c] hover:bg-[var(--color-brand-dim)]"
          >
            Search
          </button>
        </form>
      </div>
    </section>
  );
}

export function FeaturedMatch({ fixture }: { fixture: UpcomingFixture }) {
  const face = fixtureFace(fixture);
  const when = dateLabel(fixture.startsAt);
  const time = face.centre.kind === "kickoff" ? face.centre.label : null;
  const count = fixture.venues.length;
  const meta = [fixture.competition, fixture.broadcastInfo]
    .filter(Boolean)
    .join(" · ");
  return (
    <Link
      href={fixtureWatchHref(fixture)}
      className="group relative isolate flex min-w-0 flex-[3_1_30rem] flex-col gap-6 overflow-hidden rounded-3xl bg-[#0f1a14] p-6 text-white sm:p-8"
    >
      <Image
        src={fixture.imageUrl ?? "/images/home-hero.jpg"}
        alt=""
        fill
        sizes="(min-width: 1024px) 40rem, 100vw"
        className="-z-20 object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,12,9,0.55)_0%,rgba(8,12,9,0.78)_55%,rgba(8,12,9,0.92)_100%)]"
      />
      <span className="flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-300">
        <span className="text-xs font-semibold tracking-[0.06em] text-[var(--color-brand)] uppercase">
          Featured match
        </span>
        {meta ? <span>{meta}</span> : null}
      </span>
      {face.home && face.away ? (
        <span className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 text-center">
          <span className="flex flex-col items-center gap-3">
            <TeamDot
              side={face.home}
              role="home"
              size="h-14 w-14 sm:h-20 sm:w-20"
            />
            <span className="text-base font-bold sm:text-xl">
              {face.home.name}
            </span>
          </span>
          <span className="flex flex-col gap-1">
            <span className="font-display text-3xl font-extrabold tabular-nums sm:text-5xl">
              {time ?? "TBC"}
            </span>
            {when ? (
              <span className="text-sm text-zinc-300">{when}</span>
            ) : null}
          </span>
          <span className="flex flex-col items-center gap-3">
            <TeamDot
              side={face.away}
              role="away"
              size="h-14 w-14 sm:h-20 sm:w-20"
            />
            <span className="text-base font-bold sm:text-xl">
              {face.away.name}
            </span>
          </span>
        </span>
      ) : (
        <span className="flex flex-col gap-2">
          <span className="font-display text-3xl font-extrabold sm:text-4xl">
            {fixture.title}
          </span>
          <span className="text-zinc-300">
            {[when, time].filter(Boolean).join(" · ")}
          </span>
        </span>
      )}
      <span className="inline-flex min-h-12 items-center self-center rounded-xl bg-[var(--color-brand)] px-6 font-bold text-[#0b0f0c]">
        {count > 0
          ? `See ${count} bar${count === 1 ? "" : "s"} showing it`
          : "Find where to watch"}
      </span>
    </Link>
  );
}

export function ComingUpRow({ fixture }: { fixture: UpcomingFixture }) {
  const face = fixtureFace(fixture);
  const when = dateLabel(fixture.startsAt);
  const time = face.centre.kind === "kickoff" ? face.centre.label : null;
  const count = fixture.venues.length;
  const meta = [fixture.competition, fixture.broadcastInfo]
    .filter(Boolean)
    .join(" · ");
  return (
    <li className="border-b border-zinc-100">
      <Link
        href={fixtureWatchHref(fixture)}
        className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-3 py-4 text-zinc-950 hover:bg-zinc-50"
      >
        <span className="flex flex-col">
          <span className="text-xs text-zinc-500">{when ?? "Date TBC"}</span>
          <span className="font-bold tabular-nums">{time ?? "TBC"}</span>
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-semibold">
            {face.home && face.away
              ? `${face.home.name} vs ${face.away.name}`
              : fixture.title}
          </span>
          {meta ? (
            <span className="truncate text-sm text-zinc-500">{meta}</span>
          ) : null}
        </span>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            count > 0
              ? "bg-emerald-50 text-emerald-800"
              : "bg-zinc-100 text-zinc-700"
          }`}
        >
          {venueCountLabel(count)}
        </span>
      </Link>
    </li>
  );
}

export function HomeLanding({
  fixtures,
  venues,
  guides,
}: {
  fixtures: UpcomingFixture[];
  venues: FeaturedHomeVenue[];
  guides: HomeGuideCard[];
}) {
  const sorted = sortUpcomingFixtures(fixtures);
  const featured = sorted.find((item) => item.featured) ?? sorted[0] ?? null;
  const comingUp = sorted
    .filter((item) => item !== featured)
    .slice(0, COMING_UP_LIMIT);

  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <HomeHero />

      <div className="mx-auto flex max-w-7xl flex-col gap-14 px-4 py-10 sm:px-6 sm:py-14 lg:gap-16 lg:px-8">
        <section aria-label="Browse" className="flex flex-col gap-4">
          <BrowseRow label="Sports">
            {BROWSE_SPORTS.map((item) => (
              <Chip key={item.href} href={item.href}>
                {item.label}
              </Chip>
            ))}
          </BrowseRow>
          <BrowseRow label="Competitions">
            {BROWSE_COMPETITIONS.map((item) => (
              <Chip key={item.href} href={item.href}>
                {item.label}
              </Chip>
            ))}
          </BrowseRow>
          <BrowseRow label="Cities">
            {NAV_CITIES.map((city) => (
              <Chip key={city.slug} href={city.watchHref}>
                {city.name}
              </Chip>
            ))}
          </BrowseRow>
        </section>

        {featured ? (
          <section className="flex flex-wrap gap-6">
            <FeaturedMatch fixture={featured} />
            <div className="flex min-w-0 flex-[2_1_20rem] flex-col">
              <SectionHeading
                title="Coming up"
                href="/fixtures"
                linkLabel="All matches"
              />
              {comingUp.length > 0 ? (
                <ul className="mt-2 border-t border-zinc-200">
                  {comingUp.map((fixture) => (
                    <ComingUpRow key={fixture.slug} fixture={fixture} />
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-zinc-600">
                  More fixtures are added every week.{" "}
                  <Link
                    href="/watch"
                    className="font-semibold text-emerald-800"
                  >
                    Browse watch venues
                  </Link>
                </p>
              )}
            </div>
          </section>
        ) : null}

        {venues.length > 0 ? (
          <section className="flex flex-col gap-5">
            <SectionHeading
              title="Featured venues"
              href="/venues"
              linkLabel="All venues"
            />
            <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {venues.slice(0, 8).map((venue) => (
                <li key={venue.slug} className="flex min-w-0">
                  <FeaturedVenueCard venue={venue} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="flex flex-col gap-5">
          <SectionHeading
            title="Places to play"
            href="/venues?intent=play"
            linkLabel="Find a venue"
          />
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {PLAY_TILES.map((tile) => (
              <li key={tile.sport}>
                <Link
                  href={`/venues?sport=${tile.sport}`}
                  className={`flex min-h-32 flex-col justify-between rounded-2xl p-5 transition-transform hover:-translate-y-0.5 ${tile.className}`}
                >
                  <span className="font-display text-2xl font-extrabold">
                    {tile.label}
                  </span>
                  <span className="text-sm font-semibold">Find a venue</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {guides.length > 0 ? (
          <section className="flex flex-col gap-5">
            <SectionHeading
              title="Local guides"
              href="/guides"
              linkLabel="All guides"
            />
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {guides.slice(0, 6).map((guide) => (
                <li key={guide.id}>
                  <Link
                    href={guide.href}
                    className="group flex flex-col gap-3 text-zinc-950"
                  >
                    <span className="relative block aspect-[16/9] overflow-hidden rounded-2xl bg-zinc-100">
                      {guide.imageUrl ? (
                        <Image
                          src={guide.imageUrl}
                          alt=""
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 640px) 100vw, 24rem"
                        />
                      ) : null}
                    </span>
                    {guide.label ? (
                      <span className="text-sm font-semibold text-emerald-800">
                        {guide.label}
                      </span>
                    ) : null}
                    <span className="text-lg leading-snug font-bold">
                      {guide.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
