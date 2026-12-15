import assert from "node:assert/strict";
import { test } from "node:test";
import { activeMobileTab, NAV_CITIES, PRIMARY_NAV } from "./primary-nav.ts";

test("primary nav is Watch, Play, Cities, Guides", () => {
  assert.deepEqual(
    PRIMARY_NAV.map((item) => item.label),
    ["Watch", "Play", "Cities", "Guides"],
  );
});

test("Play links to the venue finder, not the scoring app", () => {
  const play = PRIMARY_NAV.find((item) => item.id === "play");
  assert.equal(play?.href, "/venues?intent=play");
});

test("city links go to watch hubs and the play venue finder", () => {
  const jhb = NAV_CITIES.find((city) => city.slug === "johannesburg");
  assert.equal(jhb?.watchHref, "/watch/johannesburg");
  assert.equal(jhb?.playHref, "/venues?intent=play&location=johannesburg");
});

test("active mobile tab follows the path", () => {
  assert.equal(activeMobileTab("/watch/rugby"), "watch");
  assert.equal(activeMobileTab("/fixtures/ireland-vs-england-2027-02-07"), "watch");
  assert.equal(activeMobileTab("/guides/best-sports-bars-johannesburg"), "guides");
  assert.equal(activeMobileTab("/venues", "?intent=play"), "play");
  assert.equal(activeMobileTab("/venues/benchwarmers-sports-bar"), "venues");
  assert.equal(activeMobileTab("/"), null);
});
