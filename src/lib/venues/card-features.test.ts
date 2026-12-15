import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { venueCardFeatures } from "./card-features.ts";

describe("venueCardFeatures", () => {
  const venue = {
    has_generator_backup: true,
    has_big_screens: true,
    has_food_menu: true,
    has_parking: true,
    has_outdoor_area: false,
  };

  it("lists the most useful features first, capped at three", () => {
    assert.deepEqual(venueCardFeatures(venue, { supportsWatch: true }), [
      "Backup power",
      "Big screens",
      "Food",
    ]);
  });

  it("drops screen features on Play cards", () => {
    assert.deepEqual(
      venueCardFeatures(venue, { supportsWatch: false, limit: 5 }),
      ["Backup power", "Food", "Parking"],
    );
  });
});
