import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { venueFinderCities, venueFinderSports } from "./hub.ts";

describe("venue finder links", () => {
  it("lists only play sports for Play, linking to play pages", () => {
    const sports = venueFinderSports("play");
    assert.ok(sports.some((sport) => sport.slug === "padel"));
    assert.equal(
      sports.some((sport) => sport.slug === "motorsport"),
      false,
    );
    for (const sport of sports) assert.match(sport.href, /^\/play\//);
  });

  it("lists watch sports for Watch, linking to watch pages", () => {
    const sports = venueFinderSports("watch");
    assert.ok(sports.some((sport) => sport.slug === "rugby"));
    for (const sport of sports) assert.match(sport.href, /^\/watch\//);
  });

  it("sends Play city chips to the Play city page", () => {
    const joburg = venueFinderCities("play").find(
      (city) => city.slug === "johannesburg",
    );
    assert.equal(joburg?.href, "/play/johannesburg");
    assert.equal(
      venueFinderCities("watch").find((city) => city.slug === "johannesburg")
        ?.href,
      "/watch/johannesburg",
    );
  });
});
