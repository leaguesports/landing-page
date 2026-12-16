import assert from "node:assert/strict";
import { test } from "node:test";
import { activePrimaryNav, NAV_CITIES, PRIMARY_NAV } from "./primary-nav.ts";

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
