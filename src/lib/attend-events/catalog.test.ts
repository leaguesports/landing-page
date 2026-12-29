import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CATALOG_EVENTS,
  catalogDateStub,
  catalogSportsForLane,
  findCatalogEvent,
  formatCatalogDates,
  listCatalogEvents,
} from "./catalog.ts";

const NOW = new Date("2026-12-29T10:00:00.000Z");

describe("catalog events", () => {
  it("keeps unique slugs and both lanes", () => {
    const slugs = CATALOG_EVENTS.map((event) => event.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    assert.ok(CATALOG_EVENTS.some((event) => event.lane === "attend"));
    assert.ok(CATALOG_EVENTS.some((event) => event.lane === "enter"));
    assert.ok(findCatalogEvent("2027-michelin-24h-kyalami"));
    assert.equal(findCatalogEvent("not a slug"), null);
  });

  it("lists current attend and enter events in date order", () => {
    const attend = listCatalogEvents({ lane: "attend", now: NOW });
    const enter = listCatalogEvents({ lane: "enter", now: NOW });
    assert.equal(attend[0]?.slug, "2027-new-year-test-newlands");
    assert.equal(attend[1]?.slug, "2027-michelin-24h-kyalami");
    assert.ok(enter.every((event) => event.lane === "enter"));
    assert.ok(
      attend.every(
        (event, index) =>
          index === 0 || event.startsAt >= attend[index - 1]!.startsAt,
      ),
    );
  });

  it("filters by sport and city without leaking the other lane", () => {
    const golf = listCatalogEvents({ lane: "attend", sport: "golf", now: NOW });
    assert.ok(golf.length >= 3);
    assert.ok(golf.every((event) => event.sportSlug === "golf"));

    const joburg = listCatalogEvents({
      lane: "attend",
      city: "jhb",
      now: NOW,
    });
    assert.deepEqual(
      joburg.map((event) => event.slug),
      ["2027-michelin-24h-kyalami", "2027-joburg-open"],
    );

    const cycling = listCatalogEvents({
      lane: "enter",
      sport: "cycling",
      now: NOW,
    });
    assert.deepEqual(
      cycling.map((event) => event.slug),
      ["2027-cape-town-cycle-tour", "2027-absa-cape-epic"],
    );
  });

  it("drops events after their SA end day", () => {
    const afterKyalami = new Date("2027-01-11T08:00:00.000Z");
    const attend = listCatalogEvents({ lane: "attend", now: afterKyalami });
    assert.equal(
      attend.some((event) => event.slug === "2027-michelin-24h-kyalami"),
      false,
    );
    assert.equal(
      attend.some((event) => event.slug === "2027-new-year-test-newlands"),
      false,
    );
  });

  it("names the sports that currently have events in a lane", () => {
    const sports = catalogSportsForLane("attend", { now: NOW }).map(
      (sport) => sport.slug,
    );
    assert.deepEqual(sports, ["cricket", "motorsport", "golf"]);
  });

  it("formats a same-month date range", () => {
    const kyalami = findCatalogEvent("2027-michelin-24h-kyalami");
    assert.ok(kyalami);
    assert.equal(formatCatalogDates(kyalami), "8–10 Jan 2027");
    assert.deepEqual(catalogDateStub(kyalami), { lead: "8–10", sub: "JAN" });
  });

  it("keeps a cross-month stub short enough for the ticket", () => {
    const oceans = findCatalogEvent("2027-two-oceans-marathon");
    assert.ok(oceans);
    assert.deepEqual(catalogDateStub(oceans), {
      lead: "31–4",
      sub: "MAR–APR",
    });
  });
});
