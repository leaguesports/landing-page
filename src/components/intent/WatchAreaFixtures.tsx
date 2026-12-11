"use client";

import { ReserveLink } from "@/components/specials/ReserveLink";
import { RESERVE_BUTTON_ROW } from "@/components/specials/reserve-styles";
import {
  previewScreeningGroups,
  screeningVenueSuburb,
  type ScreeningVenueCard,
  type ScreeningVenueGroup,
} from "@/lib/events/screening-venues";
import { formatFixtureStartLabel } from "@/lib/events/meta";
import {
  WATCH_FIXTURE_BAR_PREVIEW,
  watchFixtureBarLabel,
  watchFixtureStartsExpanded,
} from "@/lib/intent/watch-area";
import Link from "next/link";
import { useEffect, useState } from "react";

export type WatchAreaFixtureBlock = {
  key: string;
  title: string;
  slug: string | null;
  startsAt: string;
  sportSlug: string | null;
  groups: ScreeningVenueGroup<ScreeningVenueCard>[];
};

export function WatchAreaFixtures({
  fixtures,
  initialFixtureKey,
}: {
  fixtures: readonly WatchAreaFixtureBlock[];
  initialFixtureKey: string | null;
}) {
  useEffect(() => {
    if (!initialFixtureKey) return;
    document.getElementById(`fixture-${initialFixtureKey}`)?.scrollIntoView({ block: "start" });
  }, [initialFixtureKey]);

  return (
    <div className="divide-y divide-zinc-200 border-y border-zinc-200" data-watch-fixtures="">
      {fixtures.map((fixture, index) => (
        <FixtureRow
          key={fixture.key}
          fixture={fixture}
          startsExpanded={watchFixtureStartsExpanded(index)}
        />
      ))}
    </div>
  );
}

function FixtureRow({
  fixture,
  startsExpanded,
}: {
  fixture: WatchAreaFixtureBlock;
  startsExpanded: boolean;
}) {
  const total = fixture.groups.reduce((sum, group) => sum + group.venues.length, 0);
  const [open, setOpen] = useState(startsExpanded && total > 0);
  const [showAll, setShowAll] = useState(false);
  const preview = previewScreeningGroups(fixture.groups, WATCH_FIXTURE_BAR_PREVIEW);
  const visible = showAll ? fixture.groups : preview.groups;
  const when = formatFixtureStartLabel(fixture.startsAt);
  const panelId = `fixture-bars-${fixture.key}`;

  return (
    <article id={`fixture-${fixture.key}`} className="scroll-mt-40 py-3" data-watch-fixture-row={fixture.key}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-zinc-950">{fixture.title}</h3>
          <p className="mt-0.5 text-sm text-zinc-600">
            {when ? <span>{when}</span> : null}
            {when ? <span className="text-zinc-400"> · </span> : null}
            <span data-watch-bar-count={total}>{watchFixtureBarLabel(total)}</span>
          </p>
        </div>
        {total > 0 ? (
          <button
            type="button"
            className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-950 hover:border-zinc-950"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Hide bars" : "Show bars"}
          </button>
        ) : null}
      </div>
      {open ? (
        <div id={panelId} className="mt-3" data-watch-fixture-bars="">
          <div className="space-y-4">
            {visible.map((group) => (
              <div key={group.area} data-screening-area={group.area}>
                <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">
                  {group.area}
                </h4>
                <ul>
                  {group.venues.map((venue) => (
                    <FixtureBar
                      key={venue.slug}
                      venue={venue}
                      area={group.area}
                      pageSlug={fixture.slug}
                      sport={fixture.sportSlug}
                    />
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {!showAll && preview.hiddenCount > 0 ? (
            <button
              type="button"
              className="mt-3 inline-flex min-h-11 items-center rounded-full border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-950 hover:border-zinc-950"
              onClick={() => setShowAll(true)}
            >
              Show {preview.hiddenCount} more {preview.hiddenCount === 1 ? "venue" : "venues"}
            </button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

function FixtureBar({
  venue,
  area,
  pageSlug,
  sport,
}: {
  venue: ScreeningVenueCard;
  area: string;
  pageSlug: string | null;
  sport: string | null;
}) {
  const suburb = screeningVenueSuburb(venue.place, area);
  return (
    <li className="border-b border-zinc-100 py-3 last:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href={`/venues/${venue.slug}`} className="font-medium text-zinc-950 hover:text-emerald-800">
            {venue.name}
          </Link>
          {suburb ? <p className="text-sm text-zinc-500">{suburb}</p> : null}
        </div>
        {venue.reserveHref ? (
          <ReserveLink
            href={venue.reserveHref}
            pageType="watch_city_sport"
            slug={pageSlug}
            sport={sport}
            venueName={venue.name}
            className={RESERVE_BUTTON_ROW}
          />
        ) : null}
      </div>
      {venue.offers.length > 0 ? (
        <ul className="mt-2 space-y-2">
          {venue.offers.map((offer) => (
            <li key={offer.id} className="flex items-start justify-between gap-3">
              <p className="min-w-0 text-sm leading-relaxed text-zinc-700">
                {offer.title ? <span className="font-medium text-zinc-950">{offer.title}</span> : null}
                {offer.title && offer.offer ? <span> — </span> : null}
                {offer.offer ? <span>{offer.offer}</span> : null}
              </p>
              {offer.href ? (
                <ReserveLink
                  href={offer.href}
                  pageType="watch_city_sport"
                  slug={pageSlug}
                  sport={sport}
                  venueName={venue.name}
                  className={RESERVE_BUTTON_ROW}
                />
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
