import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { VenueSpecial } from "../../sanity/schemaTypes/special.ts";
import type { UpcomingFixture } from "../sports/events-feed.ts";
import {
  buildReserveMessage,
  currentSpecialsForVenue,
  isCurrentSpecial,
  isInNextDays,
  reserveHrefForSpecial,
  reserveHrefForVenue,
  specialMatchesFixtureVenue,
  WEEKEND_WINDOW_MS,
  whatsAppReserveHref,
} from "./match.ts";
import { buildWeekendStrip } from "./weekend.ts";

const NOW = new Date("2026-12-04T10:00:00.000Z"); // Friday 12:00 SAST
const RACE = "2026-12-06T13:00:00.000Z"; // Sunday 15:00 SAST

function special(overrides: Partial<VenueSpecial> = {}): VenueSpecial {
  return {
    id: "special-1",
    title: "Paddock table",
    offer: "Two drinks with a booked table",
    startsAt: "2026-12-04T04:00:00.000Z",
    endsAt: "2026-12-06T20:00:00.000Z",
    bookingUrl: null,
    whatsappNumber: null,
    imageUrl: null,
    imageAlt: null,
    venueSlug: "time-out-sports-bar",
    venueName: "Time Out Sports Bar",
    eventSlug: null,
    eventTitle: null,
    eventStartsAt: null,
    ...overrides,
  };
}

const abuDhabi: UpcomingFixture = {
  slug: "abu-dhabi-grand-prix-2026-12-06",
  title: "Abu Dhabi Grand Prix",
  sportSlug: "motorsport",
  startsAt: RACE,
  venues: [
    { name: "Time Out Sports Bar", slug: "time-out-sports-bar", citySlug: "johannesburg" },
    { name: "Cape Bar", slug: "cape-bar", citySlug: "cape-town" },
  ],
  kind: "both",
  series: "f1",
};

describe("special matching", () => {
  it("shows an event-linked special only for that event inside the window", () => {
    const linked = special({
      eventSlug: "abu-dhabi-grand-prix",
      eventTitle: "Abu Dhabi Grand Prix",
      eventStartsAt: RACE,
    });
    assert.equal(
      specialMatchesFixtureVenue(linked, abuDhabi, "time-out-sports-bar", NOW),
      true,
    );
    assert.equal(
      specialMatchesFixtureVenue(
        linked,
        { ...abuDhabi, slug: "other-race-2026-12-06", title: "Other Race" },
        "time-out-sports-bar",
        NOW,
      ),
      false,
    );
    assert.equal(
      specialMatchesFixtureVenue(linked, abuDhabi, "cape-bar", NOW),
      false,
    );
    const before = new Date("2026-12-01T10:00:00.000Z");
    assert.equal(isCurrentSpecial(linked, before), false);
    assert.equal(
      specialMatchesFixtureVenue(linked, abuDhabi, "time-out-sports-bar", before),
      false,
    );
  });

  it("shows a venue-wide special for any screening at that venue during its dates", () => {
    const wide = special();
    assert.equal(
      specialMatchesFixtureVenue(wide, abuDhabi, "time-out-sports-bar", NOW),
      true,
    );
    assert.equal(
      specialMatchesFixtureVenue(
        wide,
        {
          slug: "springboks-2026-12-05",
          title: "Springboks vs France",
          startsAt: "2026-12-05T13:00:00.000Z",
        },
        "time-out-sports-bar",
        NOW,
      ),
      true,
    );
    assert.equal(
      specialMatchesFixtureVenue(
        wide,
        {
          slug: "later-2026-12-20",
          title: "Later fixture",
          startsAt: "2026-12-20T13:00:00.000Z",
        },
        "time-out-sports-bar",
        NOW,
      ),
      false,
    );
  });

  it("lists current specials for a venue and ignores other venues", () => {
    const rows = currentSpecialsForVenue(
      [
        special({ id: "here" }),
        special({ id: "elsewhere", venueSlug: "other-bar" }),
        special({ id: "ended", endsAt: "2026-12-04T09:00:00.000Z" }),
      ],
      "time-out-sports-bar",
      NOW,
    );
    assert.deepEqual(rows.map((row) => row.id), ["here"]);
  });
});

describe("reserve WhatsApp message", () => {
  it("builds a wa.me link with the event and SAST kickoff", () => {
    const message = buildReserveMessage("Abu Dhabi Grand Prix", RACE);
    assert.equal(
      message,
      "Hi, I'd like to reserve a table for the Abu Dhabi Grand Prix on Sun 6 Dec, 15:00 SAST.",
    );
    const href = whatsAppReserveHref("+27821234567", message);
    assert.equal(
      href,
      `https://wa.me/27821234567?text=${encodeURIComponent(message)}`,
    );
    assert.match(href ?? "", /wa\.me\/27821234567\?text=/);
    assert.equal(decodeURIComponent(href!.split("text=")[1] ?? ""), message);
  });

  it("prefers the special booking URL, then venue website, then a contact number", () => {
    const message = buildReserveMessage("Abu Dhabi Grand Prix", RACE);
    assert.equal(
      reserveHrefForSpecial(
        { bookingUrl: "https://book.example/table", whatsappNumber: "+27820000000" },
        message,
      ),
      "https://book.example/table",
    );
    assert.equal(
      reserveHrefForSpecial({ bookingUrl: null, whatsappNumber: "+27820000000" }, message),
      whatsAppReserveHref("+27820000000", message),
    );
    assert.equal(
      reserveHrefForVenue(
        { bookingUrl: null, website: "https://bar.example", phone: "0821234567" },
        message,
      ),
      "https://bar.example/",
    );
    assert.match(
      reserveHrefForVenue({ phone: "0821234567" }, message) ?? "",
      /^https:\/\/wa\.me\/27821234567\?text=/,
    );
    assert.equal(reserveHrefForVenue({}, message), null);
    assert.equal(
      reserveHrefForSpecial({ bookingUrl: "javascript:alert(1)", whatsappNumber: null }, message),
      null,
    );
  });
});

describe("seven day window", () => {
  it("includes kickoffs inside the next 7 days and hides an empty strip", () => {
    const tuesday = new Date("2026-12-01T10:00:00.000Z");
    assert.equal(isInNextDays(RACE, tuesday, WEEKEND_WINDOW_MS), true);
    assert.equal(isInNextDays("2026-12-09T13:00:00.000Z", tuesday), false);
    assert.equal(isInNextDays("2026-11-30T13:00:00.000Z", tuesday), false);

    const strip = buildWeekendStrip({
      fixtures: [
        abuDhabi,
        {
          ...abuDhabi,
          slug: "too-late-2026-12-20",
          title: "Too late",
          startsAt: "2026-12-20T13:00:00.000Z",
        },
      ],
      areaVenueSlugs: new Set(["time-out-sports-bar"]),
      specials: [
        special({
          eventSlug: "abu-dhabi-grand-prix",
          eventTitle: "Abu Dhabi Grand Prix",
          eventStartsAt: RACE,
        }),
      ],
      now: NOW,
    });
    assert.equal(strip.length, 1);
    assert.equal(strip[0]?.href, "/fixtures/abu-dhabi-grand-prix-2026-12-06#where-to-watch");
    assert.equal(strip[0]?.timeLabel, "Sun 6 Dec, 15:00 SAST");
    assert.equal(strip[0]?.specials.length, 1);
    assert.equal(strip[0]?.specials[0]?.title, "Paddock table");

    const empty = buildWeekendStrip({
      fixtures: [abuDhabi],
      areaVenueSlugs: new Set(["not-screening"]),
      now: NOW,
    });
    assert.deepEqual(empty, []);
  });
});
