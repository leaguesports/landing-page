import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { UpcomingFixture } from "../sports/events-feed.ts";
import { WATCH_FIXTURE_SLATE } from "./watch-fixture-card.ts";
import {
  WATCH_AREA_DROPPED_FILTERS,
  WATCH_AREA_POSTER_FILL,
  WATCH_AREA_QUICK_FILTERS,
  filterWatchAreaVenues,
  groupWatchAreaFixtureVenues,
  matchWatchAreaFixture,
  venuesForWatchAreaFixture,
  watchAreaCountLabel,
  watchAreaFilterAvailability,
  watchAreaPosterFill,
  watchFixtureBarLabel,
  watchFixtureStartsExpanded,
  WATCH_FIXTURE_BAR_PREVIEW,
} from "./watch-area.ts";

function fixture(partial: Partial<UpcomingFixture> & Pick<UpcomingFixture, "slug" | "title">): UpcomingFixture {
  return {
    sportSlug: "motorsport",
    startsAt: "2026-12-06T13:00:00Z",
    venues: [],
    kind: "both",
    ...partial,
  };
}

describe("watch area hero counts", () => {
  it("uses the real venue and fixture counts, including zero", () => {
    assert.equal(watchAreaCountLabel(0, "venue"), "0 venues");
    assert.equal(watchAreaCountLabel(1, "venue"), "1 venue");
    assert.equal(watchAreaCountLabel(12, "venue"), "12 venues");
    assert.equal(watchAreaCountLabel(1, "fixture"), "1 upcoming fixture");
    assert.equal(watchAreaCountLabel(3, "fixture"), "3 upcoming fixtures");
  });
});

describe("watch fixture rows", () => {
  it("counts bars from the real venue list and opens only the next fixture", () => {
    assert.equal(watchFixtureBarLabel(0), "0 bars");
    assert.equal(watchFixtureBarLabel(1), "1 bar");
    assert.equal(watchFixtureBarLabel(13), "13 bars");
    assert.equal(WATCH_FIXTURE_BAR_PREVIEW, 3);
    assert.equal(watchFixtureStartsExpanded(0), true);
    assert.equal(watchFixtureStartsExpanded(1), false);
  });
});

describe("watch area poster", () => {
  it("paints Formula 1 from the motorsport or f1 slug and leaves unknown sports slate", () => {
    assert.equal(watchAreaPosterFill("f1", "motorsport"), "#9f1239");
    assert.equal(watchAreaPosterFill(null, "motorsport"), "#9f1239");
    assert.equal(watchAreaPosterFill("not-a-sport"), WATCH_FIXTURE_SLATE);
    assert.equal(WATCH_AREA_POSTER_FILL, "#18181b");
  });
});

describe("watch area filters", () => {
  const venues = [
    { slug: "a", suburb: "Rosebank", hasBigScreen: true, hasFood: true },
    { slug: "b", suburb: "Sandton", hasBigScreen: false, hasFood: true },
    { slug: "c", suburb: "Rosebank", hasBigScreen: true, hasFood: false },
    { slug: "d", suburb: "", hasBigScreen: false, hasFood: false },
  ];

  it("offers suburb, big screen, and food, and drops booking", () => {
    assert.deepEqual(
      WATCH_AREA_QUICK_FILTERS.map((filter) => filter.id),
      ["bigScreen", "food"],
    );
    assert.deepEqual(
      WATCH_AREA_QUICK_FILTERS.map((filter) => filter.field),
      ["has_big_screens", "has_food_menu"],
    );
    assert.equal(WATCH_AREA_DROPPED_FILTERS[0]?.id, "booking");
    assert.match(WATCH_AREA_DROPPED_FILTERS[0]?.reason ?? "", /bookingUrl/);
  });

  it("filters by suburb, big screen, and food together", () => {
    const shown = filterWatchAreaVenues(venues, {
      suburb: "rosebank",
      bigScreen: true,
      food: true,
    });
    assert.deepEqual(
      shown.map((venue) => venue.slug),
      ["a"],
    );
  });

  it("hides a chip the current venues cannot match", () => {
    const onlyFood = watchAreaFilterAvailability([
      { suburb: "Rosebank", hasBigScreen: false, hasFood: true },
      { suburb: "Rosebank", hasBigScreen: false, hasFood: false },
    ]);
    assert.deepEqual(onlyFood.suburbs, []);
    assert.equal(onlyFood.bigScreen, false);
    assert.equal(onlyFood.food, true);

    const mixed = watchAreaFilterAvailability(venues);
    assert.deepEqual(mixed.suburbs, ["Rosebank", "Sandton"]);
    assert.equal(mixed.bigScreen, true);
    assert.equal(mixed.food, true);
  });
});

describe("venuesForWatchAreaFixture", () => {
  it("lists screening venues from every city, not only the page area", () => {
    const race = fixture({
      slug: "abu-dhabi-grand-prix-2026-12-06",
      title: "Abu Dhabi Grand Prix",
      venues: [
        { slug: "beer-park-sandton", name: "Beer Park Sandton", city: "Johannesburg" },
        { slug: "firemans-arms-cape-town", name: "Fireman's Arms", city: "Cape Town" },
        { slug: "mitchells", name: "Mitchell's", city: "Cape Town" },
      ],
    });
    const refs = venuesForWatchAreaFixture({
      fixture: race,
      localVenueSlugs: ["beer-park-sandton", "local-only"],
      localVenues: [
        { slug: "beer-park-sandton", name: "Beer Park Sandton", area: "Johannesburg" },
        { slug: "local-only", name: "Local Only", area: "Johannesburg" },
      ],
    });
    const alphabetical = groupWatchAreaFixtureVenues(refs);
    assert.deepEqual(
      alphabetical.map((group) => group.area),
      ["Cape Town", "Johannesburg"],
    );
    const localFirst = groupWatchAreaFixtureVenues(refs, null, "Johannesburg");
    assert.deepEqual(
      localFirst.map((group) => ({
        area: group.area,
        slugs: group.venues.map((venue) => venue.slug),
      })),
      [
        { area: "Johannesburg", slugs: ["beer-park-sandton", "local-only"] },
        { area: "Cape Town", slugs: ["firemans-arms-cape-town", "mitchells"] },
      ],
    );
    assert.equal(
      matchWatchAreaFixture([race], "abu dhabi grand prix|2026-12-06")?.slug,
      race.slug,
    );
  });
});
