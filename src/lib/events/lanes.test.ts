import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { eventsListHref } from "./scope.ts";
import {
  laneSportChips,
  parseEventLane,
  parseEventsListSport,
  resolveEventLane,
} from "./lanes.ts";

const NOW = new Date("2026-12-29T10:00:00.000Z");

describe("event lanes", () => {
  it("parses lane aliases and ignores unknown values", () => {
    assert.equal(parseEventLane("attend"), "attend");
    assert.equal(parseEventLane("enter"), "enter");
    assert.equal(parseEventLane("fixtures"), "broadcasts");
    assert.equal(parseEventLane("nope"), null);
    assert.equal(parseEventLane(undefined), null);
  });

  it("keeps /events on broadcasts unless kind is set", () => {
    assert.equal(resolveEventLane({}), "broadcasts");
    assert.equal(resolveEventLane({ kind: "attend" }), "attend");
    assert.equal(resolveEventLane({ kind: "enter" }), "enter");
    assert.equal(resolveEventLane({ kind: "broadcasts" }), "broadcasts");
  });

  it("accepts catalog sports that are not hub sports", () => {
    assert.equal(parseEventsListSport("golf"), "golf");
    assert.equal(parseEventsListSport("cycling"), "cycling");
    assert.equal(parseEventsListSport("running"), "running");
    assert.equal(parseEventsListSport("canoeing"), "canoeing");
    assert.equal(parseEventsListSport("not-a-sport"), null);
  });

  it("keeps broadcast URLs unchanged and adds kind for the other lanes", () => {
    assert.equal(eventsListHref({ kind: "broadcasts" }), "/events");
    assert.equal(eventsListHref({ kind: "attend" }), "/events?kind=attend");
    assert.equal(
      eventsListHref({ kind: "enter", sport: "cycling", city: "cpt" }),
      "/events?kind=enter&sport=cycling&city=cpt",
    );
  });

  it("builds attend sport chips from the current catalog", () => {
    const chips = laneSportChips({
      lane: "attend",
      sport: "golf",
      hrefFor: (sport) => eventsListHref({ kind: "attend", sport }),
      now: NOW,
    });
    assert.equal(chips.find((chip) => chip.slug === "golf")?.active, true);
    assert.equal(
      chips.find((chip) => chip.slug === "motorsport")?.href,
      "/events?kind=attend&sport=motorsport",
    );
  });
});
