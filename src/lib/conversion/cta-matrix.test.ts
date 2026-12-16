import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ctaAnalyticsParams,
  distinctMatrixCtas,
  selectCtaMatrix,
  stickyActions,
} from "./cta-matrix.ts";

describe("selectCtaMatrix", () => {
  it("uses Find venues + Browse on play city/sport pages, with no scorecard Start", () => {
    const matrix = selectCtaMatrix({
      pageType: "play_city_sport",
      sport: "padel",
      city: "cape-town",
      venueCount: 4,
    });
    assert.equal(matrix.primary.id, "find_venues");
    assert.equal(matrix.primary.href, "#venues");
    assert.equal(matrix.secondary.id, "browse_sport");
    assert.equal(matrix.fallback, "notify_roadmap");
  });

  it("does not dead-Start when the sport has no scorecard", () => {
    const matrix = selectCtaMatrix({
      pageType: "play_city_sport",
      sport: "rugby",
      city: "cape-town",
      venueCount: 0,
    });
    assert.equal(matrix.primary.id, "find_venues");
    assert.equal(matrix.primary.label, "Find venues");
    assert.equal(matrix.primary.href.includes("/play/padel"), false);
    assert.equal(matrix.secondary.id, "browse_sport");
    assert.equal(matrix.fallback, "notify_roadmap");
  });

  it("uses Find where to watch + Browse fixtures on watch city/sport", () => {
    const matrix = selectCtaMatrix({
      pageType: "watch_city_sport",
      sport: "soccer",
      city: "johannesburg",
      venueCount: 2,
    });
    assert.equal(matrix.primary.label, "Find where to watch");
    assert.equal(matrix.primary.href, "#venues");
    assert.equal(matrix.secondary.label, "Browse fixtures");
    assert.equal(matrix.secondary.href, "/events?sport=soccer&city=jhb");
    assert.equal(matrix.fallback, "notify_roadmap");
  });

  it("picks a play or watch primary on guides from context", () => {
    const play = selectCtaMatrix({
      pageType: "guide",
      guideIntent: "play",
      sport: "padel",
      city: "cape-town",
    });
    assert.equal(play.primary.id, "find_venues");
    const watch = selectCtaMatrix({
      pageType: "guide",
      guideIntent: "watch",
      sport: "rugby",
      relatedHref: "/events",
    });
    assert.equal(watch.primary.id, "find_watch");
    assert.equal(watch.secondary.id, "related");
    assert.equal(watch.fallback, "notify_roadmap");
  });

  it("uses Find where to watch on events", () => {
    const withVenues = selectCtaMatrix({
      pageType: "event",
      sport: "rugby",
      venueCount: 3,
      shareHref: "https://wa.me/?text=hi",
    });
    assert.equal(withVenues.primary.label, "Find where to watch");
    assert.equal(withVenues.primary.href, "#where-to-watch");
    assert.equal(withVenues.secondary.label, "Share event");
    assert.equal(withVenues.fallback, "notify");

    const empty = selectCtaMatrix({
      pageType: "event",
      sport: "rugby",
      venueCount: 0,
      shareHref: "https://wa.me/?text=hi",
    });
    assert.equal(empty.primary.label, "Find where to watch");
    assert.notEqual(empty.primary.href, "#live-feed");
  });

  it("sends play venues to WhatsApp or directions, others to fixtures", () => {
    const padel = selectCtaMatrix({
      pageType: "venue",
      sport: "padel",
      venueSlug: "the-grid",
      hasWhatsApp: true,
      whatsAppHref: "https://wa.me/27",
      hasDirections: true,
      directionsHref: "https://maps.example/the-grid",
    });
    assert.equal(padel.primary.label, "Inquire on WhatsApp");
    assert.equal(padel.secondary.label, "Get directions");
    assert.equal(padel.fallback, "claim");

    const golf = selectCtaMatrix({
      pageType: "venue",
      sport: "golf",
      hasDirections: true,
      directionsHref: "https://maps.example/glendower",
    });
    assert.equal(golf.primary.label, "Get directions");

    const fixtures = selectCtaMatrix({
      pageType: "venue",
      sport: "soccer",
      hasWhatsApp: true,
      whatsAppHref: "https://wa.me/27",
    });
    assert.equal(fixtures.primary.label, "Find fixtures");
    assert.equal(fixtures.primary.href, "/events?sport=soccer");
    assert.equal(fixtures.secondary.label, "Inquire on WhatsApp");

    const karting = selectCtaMatrix({
      pageType: "venue",
      sport: "karting",
      supportsFixtures: false,
      hasDirections: true,
      directionsHref: "https://maps.example/karting",
    });
    assert.notEqual(karting.primary.id, "find_fixtures");
    assert.equal(karting.primary.label, "Get directions");
    assert.deepEqual(
      distinctMatrixCtas(karting).map((cta) => cta.label),
      ["Get directions"],
    );
  });

  it("keeps page_type=guide and cta_slot=inline on guide in-body CTAs", () => {
    const matrix = selectCtaMatrix({
      pageType: "guide",
      guideIntent: "watch",
      sport: "rugby",
    });
    const params = ctaAnalyticsParams(matrix, "inline", {
      sport: "rugby",
      slug: "where-to-watch-springboks",
    });
    assert.equal(params.page_type, "guide");
    assert.equal(params.cta_slot, "inline");
    assert.equal(params.sport, "rugby");
    assert.equal(params.slug, "where-to-watch-springboks");
  });

  it("caps sticky actions at two", () => {
    const matrix = selectCtaMatrix({
      pageType: "play_city_sport",
      sport: "golf",
      city: "durban",
      venueCount: 1,
    });
    const sticky = stickyActions(matrix);
    assert.equal(sticky.length, 2);
    assert.equal(sticky[0], matrix.primary);
    assert.equal(sticky[1], matrix.secondary);
  });
});
