import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  guideDisplayTitle,
  metadataTitle,
  titleContainsBrand,
} from "./document-title.ts";

describe("title brand dedupe", () => {
  it("matches LeagueSports with or without a space, in any case", () => {
    assert.equal(titleContainsBrand("Best bars | LeagueSports"), true);
    assert.equal(titleContainsBrand("Best bars | League Sports"), true);
    assert.equal(titleContainsBrand("leaguesports guide"), true);
    assert.equal(titleContainsBrand("LEAGUE  SPORTS"), true);
    assert.equal(titleContainsBrand("Best Sports Bars in Cape Town"), false);
  });

  it("keeps the template suffix off titles that already name the brand", () => {
    assert.deepEqual(
      metadataTitle("Best Sports Bars in Cape Town (2026) | LeagueSports"),
      { absolute: "Best Sports Bars in Cape Town (2026) | LeagueSports" },
    );
    assert.deepEqual(metadataTitle("Watch rugby | League Sports"), {
      absolute: "Watch rugby | League Sports",
    });
    assert.equal(
      metadataTitle("Play karting at Century Karting, Cape Town"),
      "Play karting at Century Karting, Cape Town",
    );
  });

  it("keeps the brand out of guide H1s", () => {
    assert.equal(
      guideDisplayTitle("Best Sports Bars in Cape Town (2026) | LeagueSports"),
      "Best Sports Bars in Cape Town (2026)",
    );
    assert.equal(
      guideDisplayTitle("Where to watch rugby — League Sports"),
      "Where to watch rugby",
    );
    assert.equal(
      guideDisplayTitle("Best padel courts in Cape Town"),
      "Best padel courts in Cape Town",
    );
  });
});
