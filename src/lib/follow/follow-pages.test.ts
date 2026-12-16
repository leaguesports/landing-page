import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildSeriesSummaries,
  cleanStandings,
  countWithinDays,
  hasScore,
  isFollowSport,
  isSeriesSlug,
  jerseyNumber,
  splitDateStamp,
  toTicket,
} from "./follow-pages.ts";

const NOW = new Date("2026-12-16T08:00:00Z");

describe("follow pages", () => {
  it("only watch sports get a sport page", () => {
    assert.equal(isFollowSport("rugby"), true);
    assert.equal(isFollowSport("padel"), false);
  });

  it("treats sport-named and odd series values as not a competition", () => {
    assert.equal(isSeriesSlug("united-rugby-championship"), true);
    assert.equal(isSeriesSlug("rugby"), false);
    assert.equal(isSeriesSlug("Bad Slug"), false);
    assert.equal(isSeriesSlug(null), false);
  });

  it("merges series docs with event series values and orders by next kickoff", () => {
    const rows = buildSeriesSummaries(
      [
        { slug: "six-nations", name: "Six Nations" },
        { slug: "rugby", name: "Rugby" },
      ],
      [
        {
          series: "united-rugby-championship",
          competition: "United Rugby Championship",
          startsAt: "2026-12-26T15:00:00Z",
        },
        {
          series: "united-rugby-championship",
          competition: "URC",
          startsAt: "2026-10-01T15:00:00Z",
        },
        {
          series: "united-rugby-championship",
          competition: "United Rugby Championship",
          startsAt: "2026-09-01T15:00:00Z",
        },
        {
          series: "six-nations",
          competition: "Six Nations",
          startsAt: "2027-02-07T15:00:00Z",
        },
        {
          series: "currie-cup",
          competition: null,
          startsAt: "2026-09-12T13:00:00Z",
        },
        {
          series: "rugby",
          competition: "Tests",
          startsAt: "2026-12-20T13:00:00Z",
        },
      ],
      NOW,
    );
    assert.deepEqual(
      rows.map((r) => [r.slug, r.name, r.upcoming]),
      [
        ["united-rugby-championship", "United Rugby Championship", 1],
        ["six-nations", "Six Nations", 1],
        ["currie-cup", "Currie Cup", 0],
      ],
    );
  });

  it("formats jersey numbers and date stamps", () => {
    assert.equal(jerseyNumber(0), "01");
    assert.equal(jerseyNumber(11), "12");
    assert.deepEqual(splitDateStamp("2027-02-07T15:00:00Z"), {
      day: "Sun",
      date: "7 Feb",
    });
    assert.deepEqual(splitDateStamp(null), { day: "", date: "TBC" });
  });

  it("builds a ticket with both sides and the bar count", () => {
    const ticket = toTicket({
      key: "a",
      href: "/events/a",
      title: "Bulls vs Lions",
      startsAt: "2026-12-26T17:30:00Z",
      competition: "United Rugby Championship",
      venues: [{ name: "Bar", slug: "bar" }],
    });
    assert.equal(ticket.home.name, "Bulls");
    assert.equal(ticket.away?.name, "Lions");
    assert.equal(ticket.time, "19:30");
    assert.equal(ticket.bars, 1);
    assert.match(ticket.home.colour, /^#/);
  });

  it("counts fixtures in a window and reads scores", () => {
    assert.equal(
      countWithinDays(
        [
          { startsAt: "2026-12-20T00:00:00Z" },
          { startsAt: "2027-03-01T00:00:00Z" },
          { startsAt: null },
        ],
        NOW,
        30,
      ),
      1,
    );
    assert.equal(hasScore({ homeScore: 0, awayScore: 3 }), true);
    assert.equal(hasScore({ homeScore: null, awayScore: 3 }), false);
  });

  it("drops table rows without a team", () => {
    assert.deepEqual(
      cleanStandings([
        { team: " Bulls ", points: 29 },
        { team: "", points: 1 },
        { points: 3 },
      ]),
      [{ team: "Bulls", colour: null, played: null, won: null, points: 29 }],
    );
  });
});

describe("breadcrumbJsonLd", () => {
  it("numbers items and prefixes the site", async () => {
    const { breadcrumbJsonLd } = await import("./follow-pages.ts");
    const ld = breadcrumbJsonLd("https://x.co", [
      ["Rugby", "/sports/rugby"],
      ["URC", "/series/urc"],
    ]);
    assert.equal(ld.itemListElement[1].position, 2);
    assert.equal(ld.itemListElement[1].item, "https://x.co/series/urc");
  });
});

describe("seriesShortName", () => {
  it("prefers the CMS short name, else initials for long names", async () => {
    const { seriesShortName } = await import("./follow-pages.ts");
    assert.equal(seriesShortName("United Rugby Championship"), "URC");
    assert.equal(seriesShortName("Six Nations"), "Six Nations");
    assert.equal(seriesShortName("Premier League", "EPL"), "EPL");
  });
});
