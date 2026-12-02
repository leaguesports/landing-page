import { watchFixtureInk } from "@/lib/intent/watch-fixture-card";
import {
  WATCH_AREA_POSTER_FILL,
  watchAreaCountLabel,
  watchAreaPosterFill,
} from "@/lib/intent/watch-area";
import Link from "next/link";

export function WatchAreaHero({
  heading,
  sportName,
  sportSlug,
  seriesSlug,
  areaName,
  venueCount,
  fixtureCount,
  crumbs,
}: {
  heading: string;
  sportName: string;
  sportSlug: string | null;
  seriesSlug: string | null;
  areaName: string;
  venueCount: number;
  fixtureCount: number;
  crumbs: { name: string; path: string }[];
}) {
  const sportFill = watchAreaPosterFill(seriesSlug, sportSlug);
  const areaFill = WATCH_AREA_POSTER_FILL;
  const venueLabel = watchAreaCountLabel(venueCount, "venue");
  const fixtureLabel = watchAreaCountLabel(fixtureCount, "fixture");

  return (
    <header className="mx-auto max-w-7xl px-4 pt-8 pb-8 sm:px-6 sm:pt-12 sm:pb-10 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-sm text-zinc-500">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {crumbs.map((crumb, index) => {
            const last = index === crumbs.length - 1;
            return (
              <li key={crumb.path} className="flex items-center gap-2">
                {index > 0 ? <span aria-hidden>/</span> : null}
                {last ? (
                  <span className="text-zinc-800">{crumb.name}</span>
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

      <div className="mt-6 grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">
            Watch · {areaName}
          </p>
          <h1 className="mt-2 max-w-4xl font-display text-5xl tracking-wide text-zinc-950 sm:text-7xl">
            {heading}
          </h1>
          <p className="mt-4 text-sm text-zinc-600" data-watch-counts="">
            <span data-watch-venue-count={venueCount}>{venueLabel}</span>
            <span className="text-zinc-400"> · </span>
            <span data-watch-fixture-count={fixtureCount}>{fixtureLabel}</span>
          </p>
        </div>
        <div
          className="relative isolate h-36 overflow-hidden rounded-2xl lg:h-52"
          aria-hidden
          data-watch-poster=""
        >
          <span className="absolute inset-y-0 left-0 w-1/2" style={{ backgroundColor: sportFill }} />
          <span className="absolute inset-y-0 right-0 w-1/2" style={{ backgroundColor: areaFill }} />
          <span className="relative grid h-full grid-cols-2">
            <PosterHalf label={sportName} fill={sportFill} />
            <PosterHalf label={areaName} fill={areaFill} />
          </span>
        </div>
      </div>
    </header>
  );
}

function PosterHalf({ label, fill }: { label: string; fill: string }) {
  return (
    <span
      className="flex items-center justify-center px-3 text-center font-display text-4xl leading-none tracking-wide sm:text-5xl"
      style={{ color: watchFixtureInk(fill) }}
    >
      {label}
    </span>
  );
}
