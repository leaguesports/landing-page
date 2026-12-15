import assert from "node:assert/strict";
import { test } from "node:test";
import { activeMobileTab, MOBILE_TABS, NAV_CITIES, PRIMARY_NAV } from "./primary-nav.ts";

test("primary nav is Watch, Play, Events, Guides", () => {
  assert.deepEqual(
    PRIMARY_NAV.map((item) => item.label),
    ["Watch", "Play", "Events", "Guides"],
  );
});

test("mobile tabs match the header nav", () => {
  assert.deepEqual(MOBILE_TABS, PRIMARY_NAV);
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

test("active mobile tab follows the path", () => {
  assert.equal(activeMobileTab("/watch/rugby"), "watch");
  assert.equal(activeMobileTab("/play/padel/johannesburg"), "play");
  assert.equal(activeMobileTab("/events/ireland-vs-england-2027-02-07"), "events");
  assert.equal(activeMobileTab("/guides/best-sports-bars-johannesburg"), "guides");
  assert.equal(activeMobileTab("/venues", "?intent=watch"), "watch");
  assert.equal(activeMobileTab("/venues/benchwarmers-sports-bar"), null);
  assert.equal(activeMobileTab("/"), null);
});
