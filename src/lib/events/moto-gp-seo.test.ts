import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { knownSeriesLabel } from "../intent/activity.ts";
import { SPORT_CATALOG, SERIES_TO_SPORT, resolveSportSlug } from "../sports/catalog.ts";
import {
  cmsEventsToFixtures,
  EVENT_CMS_PROJECTION,
  groupScreeningsIntoFixtures,
  mergeUpcomingFixtures,
} from "../sports/events-feed.ts";
import { fixtureSeoTitle } from "./meta.ts";
import { buildFixtureProfile } from "./profile.ts";

const QATAR_SEO =
  "MotoGP Qatar Grand Prix time: Sun 8 Nov, 18:00 SAST | Where to watch";

describe("MotoGP Qatar seoTitle", () => {
  it("keeps seoTitle for series moto-gp through the map, label, projection, and metadata", () => {
    assert.equal(SERIES_TO_SPORT["moto-gp"], "motorsport");
    assert.equal(resolveSportSlug("moto-gp"), "motorsport");
    assert.equal(knownSeriesLabel("moto-gp"), "MotoGP");
    assert.match(EVENT_CMS_PROJECTION, /\bseoTitle\b/);

    const now = new Date("2026-12-01T10:00:00.000Z");
    const events = cmsEventsToFixtures(
      [
        {
          title: "MotoGP Qatar Grand Prix",
          slug: "motogp-qatar-grand-prix",
          series: "moto-gp",
          sport: "motorsport",
          startsAt: "2026-11-08T16:00:00.000Z",
          competition: "MotoGP",
          seoTitle: QATAR_SEO,
        },
      ],
      SPORT_CATALOG,
      { now, includePast: true },
    );
    const screenings = groupScreeningsIntoFixtures(
      [
        {
          name: "Time Out Sports Bar",
          slug: "time-out-sports-bar",
          upcoming_screenings: [
            {
              title: "MotoGP Qatar Grand Prix",
              startsAt: "2026-11-08T16:00:00.000Z",
            },
          ],
        },
      ],
      SPORT_CATALOG,
      { now, includePast: true },
    );
    const merged = mergeUpcomingFixtures(screenings, events);
    assert.equal(merged.length, 1);
    assert.equal(merged[0]?.series, "moto-gp");
    assert.equal(merged[0]?.sportSlug, "motorsport");
    assert.equal(merged[0]?.seoTitle, QATAR_SEO);

    assert.equal(
      fixtureSeoTitle({
        title: merged[0]!.title,
        seoTitle: merged[0]!.seoTitle,
        competition: merged[0]!.competition,
        startsAt: merged[0]!.startsAt,
      }),
      QATAR_SEO,
    );

    const profile = buildFixtureProfile({
      title: merged[0]!.title,
      series: merged[0]!.series,
      sportName: "Motorsport",
    });
    assert.match(profile.eyebrow, /MotoGP/);
  });
});
