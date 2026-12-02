import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { VenueSpecial } from "../../sanity/schemaTypes/special.ts";
import type { FeaturedHomeVenue } from "../venues/featured-home.ts";
import {
  decorateScreeningGroups,
  groupScreeningVenuesByArea,
  previewScreeningGroups,
  screeningAreaLabel,
  screeningVenueSuburb,
} from "./screening-venues.ts";

const venues = [
  { slug: "zeta", name: "Zeta Bar", area: "Johannesburg" },
  { slug: "alpha", name: "Alpha Bar", area: "Cape Town" },
  { slug: "ellis-park", name: "Ellis Park", area: "Johannesburg" },
  { slug: "midrand", name: "Midrand Fan Zone", area: "Johannesburg" },
  { slug: "cape", name: "Cape Town Bar", area: "Cape Town" },
  { slug: "alpha", name: "Alpha duplicate", area: "Cape Town" },
];

describe("groupScreeningVenuesByArea", () => {
  it("keeps every venue, grouped by area, with the host first in its city", () => {
    const groups = groupScreeningVenuesByArea(venues, "ellis-park");
    assert.deepEqual(
      groups.map((group) => ({
        area: group.area,
        slugs: group.venues.map((venue) => venue.slug),
      })),
      [
        { area: "Cape Town", slugs: ["alpha", "cape"] },
        { area: "Johannesburg", slugs: ["ellis-park", "midrand", "zeta"] },
      ],
    );
  });

  it("keeps alphabetical cities when no page city is set", () => {
    const groups = groupScreeningVenuesByArea(venues, null);
    assert.deepEqual(
      groups.map((group) => group.area),
      ["Cape Town", "Johannesburg"],
    );
  });

  it("pins the page city first and leaves the other cities alphabetical", () => {
    const groups = groupScreeningVenuesByArea(
      [
        ...venues,
        { slug: "durban-bar", name: "Durban Bar", area: "Durban" },
        { slug: "pretoria-bar", name: "Pretoria Bar", area: "Pretoria" },
      ],
      null,
      "Johannesburg",
    );
    assert.deepEqual(
      groups.map((group) => group.area),
      ["Johannesburg", "Cape Town", "Durban", "Pretoria"],
    );
    const preview = previewScreeningGroups(groups, 3);
    assert.deepEqual(
      preview.groups[0]?.area,
      "Johannesburg",
    );
    assert.ok(preview.groups.every((group, index) => index === 0 || group.area !== "Johannesburg"));
    assert.equal(
      preview.groups.reduce((sum, group) => sum + group.venues.length, 0),
      3,
    );
  });

  it("labels a missing city as Other and does not cap the list at four", () => {
    const groups = groupScreeningVenuesByArea([
      { slug: "a", name: "A", area: "" },
      { slug: "b", name: "B", area: "Durban" },
      { slug: "c", name: "C", area: "   " },
      { slug: "d", name: "D", area: "Pretoria" },
      { slug: "e", name: "E", area: "Durban" },
    ]);
    assert.equal(screeningAreaLabel(null), "Other");
    assert.equal(
      groups.reduce((sum, group) => sum + group.venues.length, 0),
      5,
    );
    assert.deepEqual(
      groups.map((group) => group.area),
      ["Durban", "Other", "Pretoria"],
    );
    assert.deepEqual(
      groups[1]?.venues.map((venue) => venue.slug),
      ["a", "c"],
    );
  });
});

describe("screeningVenueSuburb", () => {
  it("drops the city already shown as the group heading", () => {
    assert.equal(
      screeningVenueSuburb("Sandown, Johannesburg", "Johannesburg"),
      "Sandown",
    );
    assert.equal(screeningVenueSuburb("Cape Town", "Cape Town"), null);
    assert.equal(screeningVenueSuburb("  ", "Johannesburg"), null);
    assert.equal(screeningVenueSuburb("Rosebank", "Other"), "Rosebank");
  });
});

describe("previewScreeningGroups", () => {
  it("hides venues past the preview and reports the real remainder", () => {
    const groups = groupScreeningVenuesByArea(venues, null);
    const preview = previewScreeningGroups(groups, 3);
    assert.equal(preview.total, 5);
    assert.equal(preview.hiddenCount, 2);
    assert.deepEqual(
      preview.groups.map((group) => ({
        area: group.area,
        slugs: group.venues.map((venue) => venue.slug),
      })),
      [
        { area: "Cape Town", slugs: ["alpha", "cape"] },
        { area: "Johannesburg", slugs: ["ellis-park"] },
      ],
    );
  });

  it("returns every group when the list is short", () => {
    const groups = groupScreeningVenuesByArea(venues.slice(0, 2), null);
    const preview = previewScreeningGroups(groups, 8);
    assert.equal(preview.hiddenCount, 0);
    assert.equal(preview.total, 2);
  });
});

describe("decorateScreeningGroups", () => {
  const now = new Date("2026-12-02T12:00:00Z");
  const fixture = {
    slug: "abu-dhabi-grand-prix-2026-12-06",
    title: "Abu Dhabi Grand Prix",
    startsAt: "2026-12-06T13:00:00Z",
  };

  function card(partial: Partial<FeaturedHomeVenue> & Pick<FeaturedHomeVenue, "slug" | "name">): FeaturedHomeVenue {
    return {
      place: "Sandton, Johannesburg",
      sports: [],
      imageUrl: "",
      imageAlt: partial.name,
      ...partial,
    };
  }

  function special(partial: Partial<VenueSpecial> & Pick<VenueSpecial, "id" | "venueSlug">): VenueSpecial {
    return {
      title: "Race day platter",
      offer: "Two-for-one",
      startsAt: "2026-12-01T00:00:00Z",
      endsAt: "2026-12-07T00:00:00Z",
      bookingUrl: null,
      whatsappNumber: null,
      imageUrl: null,
      imageAlt: null,
      venueName: "Test venue",
      eventSlug: null,
      eventTitle: null,
      eventStartsAt: null,
      ...partial,
    };
  }

  it("attaches the current special and falls back to the venue contact", () => {
    const groups = decorateScreeningGroups(
      [
        {
          area: "Johannesburg",
          venues: [
            card({
              slug: "beer-park",
              name: "Beer Park",
              bookingUrl: null,
              phone: "0821234567",
            }),
            card({
              slug: "quiet-bar",
              name: "Quiet Bar",
              website: "https://quiet.example",
            }),
          ],
        },
      ],
      fixture,
      [
        special({
          id: "special-beer",
          venueSlug: "beer-park",
          bookingUrl: "https://book.example/table",
        }),
      ],
      now,
    );
    const [beer, quiet] = groups[0]?.venues ?? [];
    assert.equal(beer?.offers.length, 1);
    assert.equal(beer?.offers[0]?.href, "https://book.example/table");
    assert.equal(beer?.reserveHref, null);
    assert.equal(quiet?.offers.length, 0);
    assert.equal(quiet?.reserveHref, "https://quiet.example/");
  });
});
