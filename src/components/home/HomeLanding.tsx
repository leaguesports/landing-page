import { IconPattern } from "@/components/decor/SportPatterns";
import { SportyHome } from "@/components/home/SportyHome";
import {
  buildWatchFixtureFace,
  formatWatchFixtureDateStamp,
  watchFixtureFill,
  type WatchFixtureSide,
} from "@/lib/intent/watch-fixture-card";
import { fixtureWatchHref } from "@/lib/sports/events-path";
import {
  sortUpcomingFixtures,
  type UpcomingFixture,
} from "@/lib/sports/events-feed";
import type { FeaturedHomeVenue } from "@/lib/venues/featured-home";
import type { HomeStats } from "@/services/venueHub";
import Image from "next/image";
import Link from "next/link";

/** Play sports whose CMS photos the home page asks for. */
export const PLAY_TILE_SPORTS = [
  { slug: "padel", label: "Padel" },
  { slug: "golf", label: "Golf" },
  { slug: "tennis", label: "Tennis" },
  { slug: "squash", label: "Squash" },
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
  const home = face.home
    ? watchFixtureFill(face.home.primaryColour, "home")
    : "#3dff8a";
  const away = face.away
    ? watchFixtureFill(face.away.primaryColour, "away")
    : "#0b0f0c";
  return (
    <li className="py-1.5">
      <Link
        href={fixtureWatchHref(fixture)}
        className="group relative flex overflow-hidden rounded-2xl bg-zinc-100 text-zinc-950 transition-transform hover:-translate-y-0.5"
      >
        <IconPattern
          color="#0b0f0c"
          opacity={0.1}
          size={16}
          gap={38}
          className="[mask-image:linear-gradient(90deg,transparent_25%,black)]"
        />
        <span
          aria-hidden
          className="relative w-2.5 shrink-0"
          style={{
            background: `linear-gradient(180deg, ${home} 50%, ${away} 50%)`,
          }}
        />
        <span className="relative flex min-w-0 flex-1 flex-col gap-1 px-4 py-3">
          <span className="truncate text-[11px] font-black tracking-widest text-zinc-500 uppercase">
            {fixture.competition ?? "Fixture"}
          </span>
          <span className="truncate font-black">
            {face.home && face.away
              ? `${face.home.name} vs ${face.away.name}`
              : fixture.title}
          </span>
          <span
            className={`w-fit rounded-full px-2.5 py-0.5 text-[11px] font-black uppercase italic ${
              count > 0
                ? "bg-[var(--color-brand)] text-zinc-950"
                : "bg-white text-zinc-700"
            }`}
          >
            {venueCountLabel(count)}
          </span>
        </span>
        <span className="relative flex w-24 shrink-0 flex-col items-center justify-center border-l-2 border-dashed border-zinc-300 bg-[repeating-linear-gradient(-55deg,rgba(11,15,12,0.08)_0_6px,transparent_6px_12px)]">
          <span className="font-display kit text-2xl tabular-nums">
            {time ?? "TBC"}
          </span>
          <span className="text-[11px] font-bold text-zinc-500 uppercase">
            {when ?? "Date TBC"}
          </span>
        </span>
      </Link>
    </li>
  );
}

export function HomeLanding({
  fixtures,
  venues,
  guides,
  sportPhotos = {},
  stats = null,
}: {
  fixtures: UpcomingFixture[];
  venues: FeaturedHomeVenue[];
  guides: HomeGuideCard[];
  sportPhotos?: Record<string, string>;
  stats?: HomeStats | null;
}) {
  return (
    <SportyHome
      fixtures={sortUpcomingFixtures(fixtures)}
      venues={venues}
      photos={sportPhotos}
      stats={stats}
      guides={guides}
    />
  );
}
