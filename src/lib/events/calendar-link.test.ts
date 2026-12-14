import assert from "node:assert/strict";
import { test } from "node:test";
import { googleCalendarHref } from "./calendar-link.ts";

test("builds a two-hour Google Calendar entry from kickoff", () => {
  const href = googleCalendarHref({
    title: "Ireland vs England",
    startsAt: "2027-02-07T15:00:00.000Z",
    pageUrl: "https://leaguesports.co.za/events/ireland-vs-england-2027-02-07",
  });
  assert.ok(href);
  const url = new URL(href);
  assert.equal(url.hostname, "calendar.google.com");
  assert.equal(url.searchParams.get("text"), "Ireland vs England");
  assert.equal(url.searchParams.get("dates"), "20270207T150000Z/20270207T170000Z");
  assert.match(url.searchParams.get("details") ?? "", /ireland-vs-england-2027-02-07/);
});

test("uses the end time when it is after kickoff", () => {
  const href = googleCalendarHref({
    title: "Race",
    startsAt: "2027-03-07T04:00:00Z",
    endsAt: "2027-03-07T06:30:00Z",
    pageUrl: "https://leaguesports.co.za/events/race",
  });
  assert.equal(new URL(href!).searchParams.get("dates"), "20270307T040000Z/20270307T063000Z");
});

test("returns null without a valid kickoff", () => {
  assert.equal(googleCalendarHref({ title: "TBC", startsAt: null, pageUrl: "x" }), null);
  assert.equal(googleCalendarHref({ title: "TBC", startsAt: "soon", pageUrl: "x" }), null);
});
