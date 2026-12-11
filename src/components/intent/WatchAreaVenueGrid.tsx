"use client";

import { FeaturedVenueCard } from "@/components/venues/FeaturedVenueCard";
import {
  filterWatchAreaVenues,
  watchAreaFilterAvailability,
  type WatchAreaGridFlags,
} from "@/lib/intent/watch-area";
import type { FeaturedHomeVenue } from "@/lib/venues/featured-home";
import { useMemo, useState, type ButtonHTMLAttributes } from "react";

const chipOn = "border-transparent bg-zinc-950 font-semibold text-white";
const chipOff = "border-zinc-300 bg-white text-zinc-800 hover:border-zinc-950";

export type WatchAreaGridCard = FeaturedHomeVenue & WatchAreaGridFlags;

export function WatchAreaVenueGrid({
  venues,
  heading,
}: {
  venues: readonly WatchAreaGridCard[];
  heading: string;
}) {
  const [suburb, setSuburb] = useState<string | null>(null);
  const [bigScreen, setBigScreen] = useState(false);
  const [food, setFood] = useState(false);
  const available = useMemo(() => watchAreaFilterAvailability(venues), [venues]);
  const visible = useMemo(
    () => filterWatchAreaVenues(venues, { suburb, bigScreen, food }),
    [venues, suburb, bigScreen, food],
  );
  const filtering = Boolean(suburb) || bigScreen || food;

  return (
    <div data-watch-venue-grid="">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-3xl tracking-wide text-zinc-950">{heading}</h2>
        <p className="text-sm text-zinc-600">
          {filtering
            ? `Showing ${visible.length} of ${venues.length}`
            : `${venues.length} ${venues.length === 1 ? "venue" : "venues"}`}
        </p>
      </div>

      {available.suburbs.length > 0 || available.bigScreen || available.food ? (
        <div
          className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
          aria-label="Venue filters"
          data-watch-filters=""
        >
          <FilterChip pressed={!filtering} onClick={() => {
            setSuburb(null);
            setBigScreen(false);
            setFood(false);
          }}>
            All
          </FilterChip>
          {available.suburbs.map((chip) => {
            const on = suburb?.toLowerCase() === chip.toLowerCase();
            return (
              <FilterChip
                key={chip}
                pressed={on}
                data-watch-suburb={chip}
                onClick={() => setSuburb(on ? null : chip)}
              >
                {chip}
              </FilterChip>
            );
          })}
          {available.bigScreen ? (
            <FilterChip
              pressed={bigScreen}
              data-watch-filter="big-screen"
              onClick={() => setBigScreen((value) => !value)}
            >
              Big screen
            </FilterChip>
          ) : null}
          {available.food ? (
            <FilterChip
              pressed={food}
              data-watch-filter="food"
              onClick={() => setFood((value) => !value)}
            >
              Food
            </FilterChip>
          ) : null}
        </div>
      ) : null}

      {visible.length > 0 ? (
        <ul className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {visible.map((venue) => (
            <li key={venue.slug} className="flex min-w-0">
              <FeaturedVenueCard venue={venue} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5 rounded-2xl border border-zinc-200 px-5 py-8">
          <p className="text-sm text-zinc-700">No venues match these filters.</p>
          <button
            type="button"
            className="mt-3 text-sm font-medium text-emerald-800 hover:text-zinc-950"
            onClick={() => {
              setSuburb(null);
              setBigScreen(false);
              setFood(false);
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

function FilterChip({
  pressed,
  onClick,
  children,
  ...rest
}: {
  pressed: boolean;
  onClick: () => void;
  children: string;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      aria-pressed={pressed}
      onClick={onClick}
      className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1.5 text-sm ${
        pressed ? chipOn : chipOff
      }`}
    >
      {children}
    </button>
  );
}
