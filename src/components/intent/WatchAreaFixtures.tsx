"use client";

import { ScreeningVenues } from "@/components/events/ScreeningVenues";
import { WatchFixtureCard } from "@/components/intent/WatchFixtureCard";
import type { ScreeningVenueCard, ScreeningVenueGroup } from "@/lib/events/screening-venues";
import type { WatchFixtureFace } from "@/lib/intent/watch-fixture-card";
import { useEffect } from "react";

export type WatchAreaFixtureBlock = {
  key: string;
  title: string;
  slug: string | null;
  kickoffLabel: string | null;
  competition: string | null;
  sportSlug: string | null;
  face: WatchFixtureFace;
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
    document
      .getElementById(`fixture-${initialFixtureKey}`)
      ?.scrollIntoView({ block: "start" });
  }, [initialFixtureKey]);

  return (
    <div className="space-y-8" data-watch-fixtures="">
      {fixtures.map((fixture) => (
        <article
          key={fixture.key}
          id={`fixture-${fixture.key}`}
          className="scroll-mt-40 rounded-3xl border border-zinc-200 p-4 sm:p-5"
          aria-labelledby={`fixture-title-${fixture.key}`}
        >
          <h3 id={`fixture-title-${fixture.key}`} className="sr-only">
            {fixture.title}
          </h3>
          {fixture.competition ? (
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
              {fixture.competition}
            </p>
          ) : null}
          <div className="max-w-md">
            <WatchFixtureCard
              poster
              fixtureKey={fixture.key}
              title={fixture.title}
              face={fixture.face}
              sportLabel={null}
            />
          </div>
          {fixture.kickoffLabel ? (
            <p className="mt-3 text-sm text-zinc-600">{fixture.kickoffLabel}</p>
          ) : null}
          <div className="mt-5">
            <ScreeningVenues
              groups={fixture.groups}
              pageType="watch_city_sport"
              sport={fixture.sportSlug}
              slug={fixture.slug}
            />
          </div>
        </article>
      ))}
    </div>
  );
}
