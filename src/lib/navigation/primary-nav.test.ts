import assert from "node:assert/strict";
import { test } from "node:test";
import {
  activePrimaryNav,
  NAV_CITIES,
  NAV_PLAY_SPORTS,
  NAV_WATCH_SERIES,
  NAV_WATCH_SPORTS,
  NAV_WATCH_VENUES,
  PRIMARY_NAV,
  primaryNavMenuGroups,
} from "./primary-nav.ts";

test("primary nav is Watch, Play, Events, Guides", () => {
  assert.deepEqual(
    PRIMARY_NAV.map((item) => item.label),
    ["Watch", "Play", "Events", "Guides"],
  );
});

test("Play links to the Play hub, not the scoring app", () => {
  const play = PRIMARY_NAV.find((item) => item.id === "play");
  assert.equal(play?.href, "/play");
});

test("city links go to the Watch and Play city pages", () => {
  const jhb = NAV_CITIES.find((city) => city.slug === "johannesburg");
  assert.equal(jhb?.watchHref, "/watch/johannesburg");
  assert.equal(jhb?.playHref, "/play/johannesburg");
});

test("active primary nav follows the path", () => {
  assert.equal(activePrimaryNav("/watch/rugby"), "watch");
  assert.equal(activePrimaryNav("/play/padel/johannesburg"), "play");
  assert.equal(activePrimaryNav("/events/ireland-vs-england-2027-02-07"), "events");
  assert.equal(activePrimaryNav("/guides/best-sports-bars-johannesburg"), "guides");
  assert.equal(activePrimaryNav("/venues", "?intent=watch"), "watch");
  assert.equal(activePrimaryNav("/venues/benchwarmers-sports-bar"), null);
  assert.equal(activePrimaryNav("/"), null);
});

test("Watch desktop menu lists sports, series, and venue cities", () => {
  assert.deepEqual(
    NAV_WATCH_SPORTS.map((item) => item.href),
    ["/watch/soccer", "/watch/rugby", "/watch/cricket", "/watch/motorsport"],
  );
  assert.deepEqual(
    NAV_WATCH_SERIES.map((item) => item.href),
    [
      "/watch/premier-league",
      "/watch/six-nations",
      "/watch/united-rugby-championship",
      "/watch/f1",
      "/watch/moto-gp",
    ],
  );
  assert.deepEqual(
    NAV_WATCH_VENUES.map((item) => item.label),
    NAV_CITIES.map((city) => city.name),
  );
  const groups = primaryNavMenuGroups("watch");
  assert.deepEqual(
    groups.map((group) => group.heading),
    ["Sports", "Series", "Venues"],
  );
});

test("Play desktop menu lists sports to pick", () => {
  assert.ok(NAV_PLAY_SPORTS.some((item) => item.href === "/play/padel"));
  assert.ok(NAV_PLAY_SPORTS.some((item) => item.href === "/play/golf"));
  const groups = primaryNavMenuGroups("play");
  assert.deepEqual(
    groups.map((group) => group.heading),
    ["Sports"],
  );
  assert.deepEqual(primaryNavMenuGroups("events"), []);
  assert.deepEqual(primaryNavMenuGroups("guides"), []);
});
