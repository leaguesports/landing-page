import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  fixtureSlugFromTitle,
  legacyFixtureSlugFromTitle,
} from "../sports/events-feed.ts";
import {
  eventSlugLookupToken,
  resolveEventSlugRedirect,
  type EventSlugCandidate,
} from "./slug-redirect.ts";

const LAS_VEGAS: EventSlugCandidate = {
  title: "Las Vegas Grand Prix",
  startsAt: "2026-11-22T04:00:00Z",
  slug: "las-vegas-grand-prix",
};

const SAO_PAULO: EventSlugCandidate = {
  title: "São Paulo Grand Prix",
  startsAt: "2026-11-08T17:00:00Z",
  slug: "sao-paulo-grand-prix",
};

describe("slugify transliteration", () => {
  it("folds São Paulo to sao-paulo instead of s-o-paulo", () => {
    assert.equal(
      fixtureSlugFromTitle("São Paulo Grand Prix", "2026-11-08T17:00:00Z"),
      "sao-paulo-grand-prix-2026-11-08",
    );
    assert.equal(
      legacyFixtureSlugFromTitle("São Paulo Grand Prix", "2026-11-08T17:00:00Z"),
      "s-o-paulo-grand-prix-2026-11-08",
    );
  });
});

describe("event slug redirect lookup", () => {
  it("sends the old Las Vegas date suffix to the current slug", () => {
    assert.equal(
      resolveEventSlugRedirect("las-vegas-grand-prix-2026-11-21", [LAS_VEGAS]),
      "las-vegas-grand-prix-2026-11-22",
    );
  });

  it("sends the broken s-o-paulo slug to the transliterated slug", () => {
    assert.equal(
      resolveEventSlugRedirect("s-o-paulo-grand-prix-2026-11-08", [SAO_PAULO]),
      "sao-paulo-grand-prix-2026-11-08",
    );
  });

  it("follows previousSlugs when the date suffix does not match", () => {
    const moved: EventSlugCandidate = {
      title: "Springboks vs Italy",
      startsAt: "2026-11-07T11:40:00Z",
      slug: "springboks-vs-italy-2026",
      previousSlugs: ["springboks-v-italy-2026-11-07"],
    };
    assert.equal(
      resolveEventSlugRedirect("springboks-v-italy-2026-11-07", [moved]),
      fixtureSlugFromTitle(moved.title, moved.startsAt),
    );
  });

  it("does not redirect the current slug or an ambiguous base", () => {
    assert.equal(
      resolveEventSlugRedirect("las-vegas-grand-prix-2026-11-22", [LAS_VEGAS]),
      null,
    );
    assert.equal(
      resolveEventSlugRedirect("las-vegas-grand-prix-2026-11-21", [
        LAS_VEGAS,
        { ...LAS_VEGAS, startsAt: "2026-11-23T04:00:00Z" },
      ]),
      null,
    );
  });

  it("picks a distinctive token for the Sanity lookup", () => {
    assert.equal(
      eventSlugLookupToken("las-vegas-grand-prix-2026-11-21"),
      "vegas",
    );
    assert.equal(
      eventSlugLookupToken("s-o-paulo-grand-prix-2026-11-08"),
      "paulo",
    );
  });
});
