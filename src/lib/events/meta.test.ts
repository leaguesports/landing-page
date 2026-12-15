import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  fixtureDocumentTitle,
  fixtureSeoDescription,
  fixtureSeoTitle,
  formatFixtureStartLabel,
} from "./meta.ts";

describe("fixtureSeoTitle", () => {
  it("uses seoTitle when set", () => {
    assert.equal(
      fixtureSeoTitle({
        title: "Boks vs ABs",
        seoTitle: "Springboks vs All Blacks — where to watch",
      }),
      "Springboks vs All Blacks — where to watch",
    );
  });

  it("defaults from competition, teams, and the Johannesburg kickoff", () => {
    assert.equal(
      fixtureSeoTitle({
        title: "Unused",
        competition: "Rugby Championship",
        teams: [{ name: "Springboks" }, { name: "All Blacks" }],
        startsAt: "2026-09-06T16:00:00.000Z",
      }),
      "Springboks vs All Blacks · Rugby Championship · Sun 6 Sept, 18:00 SAST",
    );
  });

  it("replaces a literal SAST start time placeholder in an SEO title", () => {
    assert.equal(
      fixtureSeoTitle({
        title: "Abu Dhabi Grand Prix",
        seoTitle: "Abu Dhabi Grand Prix. SAST start time",
        startsAt: "2026-12-06T13:00:00.000Z",
      }),
      "Abu Dhabi Grand Prix. Sun 6 Dec, 15:00 SAST",
    );
  });
});

describe("fixtureDocumentTitle", () => {
  it("leads with the fixture and the where-to-watch intent", () => {
    assert.equal(
      fixtureDocumentTitle({
        title: "Unused",
        competition: "Rugby Championship",
        teams: [{ name: "Springboks" }, { name: "All Blacks" }],
        startsAt: "2026-09-06T16:00:00.000Z",
      }),
      "Springboks vs All Blacks time in SA: Sun 6 Sept, 18:00 SAST | Where to watch",
    );
    assert.equal(
      fixtureDocumentTitle({ title: "Abu Dhabi Grand Prix" }),
      "Abu Dhabi Grand Prix: where to watch in SA",
    );
  });

  it("keeps a CMS seoTitle", () => {
    assert.equal(
      fixtureDocumentTitle({
        title: "Boks vs ABs",
        seoTitle: "Springboks vs All Blacks — where to watch",
      }),
      "Springboks vs All Blacks — where to watch",
    );
  });
});

describe("formatFixtureStartLabel", () => {
  it("formats the kickoff in Africa/Johannesburg", () => {
    assert.equal(
      formatFixtureStartLabel("2026-12-06T13:00:00.000Z"),
      "Sun 6 Dec, 15:00 SAST",
    );
    assert.equal(
      formatFixtureStartLabel("2026-11-22T04:00:00.000Z"),
      "Sun 22 Nov, 06:00 SAST",
    );
    assert.equal(formatFixtureStartLabel(null), null);
    assert.equal(formatFixtureStartLabel("not-a-date"), null);
  });
});

describe("fixtureSeoDescription", () => {
  it("prefers seoDescription, then intro, then venue-count default", () => {
    assert.equal(
      fixtureSeoDescription({
        title: "Derby",
        seoDescription: "Custom meta.",
        seoIntro: "Ignored intro",
      }),
      "Custom meta.",
    );
    assert.equal(
      fixtureSeoDescription({
        title: "Derby",
        seoIntro: "A unique intro about the derby in Johannesburg tonight.",
      }),
      "A unique intro about the derby in Johannesburg tonight.",
    );
    assert.match(
      fixtureSeoDescription({ title: "Derby", venueCount: 2 }),
      /2 bars and venues screening/,
    );
    assert.equal(
      fixtureSeoDescription({
        title: "Abu Dhabi Grand Prix",
        seoDescription:
          "Abu Dhabi Grand Prix 2026 at Yas Marina. SAST start time, season-finale watch tips.",
        startsAt: "2026-12-06T13:00:00.000Z",
      }),
      "Abu Dhabi Grand Prix 2026 at Yas Marina. Sun 6 Dec, 15:00 SAST, season-finale watch tips.",
    );
    assert.match(
      fixtureSeoDescription({
        title: "Derby",
        startsAt: "2026-12-06T13:00:00.000Z",
      }),
      /Sun 6 Dec, 15:00 SAST/,
    );
    assert.match(
      fixtureSeoDescription({
        title: "Spanish Grand Prix",
        circuitLine: "Madring, Madrid, Spain",
      }),
      /Madring, Madrid, Spain/,
    );
  });

  it("names the broadcast and venue count, within 160 characters", () => {
    const text = fixtureSeoDescription({
      title: "Unused",
      teams: [{ name: "Springboks" }, { name: "All Blacks" }],
      startsAt: "2026-09-06T16:00:00.000Z",
      venueCount: 3,
      broadcastInfo: "Live on SuperSport Rugby",
    });
    assert.equal(
      text,
      "Springboks vs All Blacks: Sun 6 Sept, 18:00 SAST. Live on SuperSport Rugby. 3 bars and venues screening it, with specials and bookings.",
    );
    assert.ok(text.length <= 160);
  });

  it("skips a long broadcast note", () => {
    const text = fixtureSeoDescription({
      title: "Derby",
      broadcastInfo: "x ".repeat(60),
    });
    assert.doesNotMatch(text, /x x/);
  });
});
