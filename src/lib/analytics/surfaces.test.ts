import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CONVERSION_EVENTS, isConversionEvent, isPageType } from "./track.ts";
import { TRACKING_SURFACES } from "./surfaces.ts";

const ACTIVATION = new Set([
  "padel_match_create",
  "padel_scorecard_share",
  "padel_match_lock",
  "badge_earned",
]);

describe("TRACKING_SURFACES", () => {
  it("only lists known conversion and activation events", () => {
    for (const row of TRACKING_SURFACES) {
      for (const event of row.events) {
        assert.equal(
          isConversionEvent(event),
          true,
          `${row.surface} unknown conversion event ${event}`,
        );
      }
      for (const event of row.activation ?? []) {
        assert.equal(
          ACTIVATION.has(event),
          true,
          `${row.surface} unknown activation event ${event}`,
        );
      }
      if (row.pageType) {
        assert.equal(isPageType(row.pageType), true);
      }
    }
  });

  it("covers every conversion event that is wired in product today", () => {
    const wired = new Set(TRACKING_SURFACES.flatMap((row) => [...row.events]));
    const expectedWired = [
      "cta_click",
      "link_click",
      "game_start",
      "game_lock",
      "share_click",
      "deep_link_land",
      "auth_soft_wall",
      "generate_lead",
      "roadmap_vote",
      "conversion_fallback",
      "search_submit",
      "search_result_click",
    ];
    for (const event of expectedWired) {
      assert.equal(wired.has(event), true, `missing surface coverage for ${event}`);
    }
    // Lobby events stay in CONVERSION_EVENTS for the catalog but are not
    // fired while lobby routes redirect to /play.
    for (const event of CONVERSION_EVENTS) {
      if (event.startsWith("lobby_")) {
        assert.equal(wired.has(event), false);
      }
    }
  });
});
