/**
 * Page → event map for the GA4 tracking layer.
 * Human guide: TRACKING.md. Keep event names inside CONVERSION_EVENTS /
 * ActivationEvent unions.
 */

import type { ActivationEvent } from "./activation.ts";
import type { ConversionEvent, PageType } from "./track.ts";

export type TrackingSurface = {
  /** Route pattern or product surface name. */
  surface: string;
  /** Primary analytics page_type when applicable. */
  pageType?: PageType;
  /** Conversion events fired on this surface. */
  events: readonly ConversionEvent[];
  /** Activation-loop events (padel create → share → lock). */
  activation?: readonly ActivationEvent[];
  /** Short note for GA / product readers. */
  notes: string;
};

export const TRACKING_SURFACES: readonly TrackingSurface[] = [
  {
    surface: "All anchors (global LinkClickTracker)",
    events: ["link_click"],
    notes:
      "header/footer/main/dialog areas; internal+external+mailto+tel; pairs with cta_click when data-cta-id set",
  },
  {
    surface: "Navbar search (global)",
    events: ["search_submit", "search_result_click"],
    notes: "search_location=navbar",
  },
  {
    surface: "Auth soft wall (global)",
    events: ["auth_soft_wall"],
    notes: "Sheet open from guest intents",
  },
  {
    surface: "Home / (SportyHome)",
    pageType: "other",
    events: ["cta_click"],
    notes:
      "find_bar, find_court, next_up_fixture, all_fixtures, fixture_ticket, pick_sport, city_watch, city_play, guide_card, claim_venue",
  },
  {
    surface: "Play landing /play",
    pageType: "other",
    events: ["cta_click"],
    notes: "pick_city, most_played_sport; hub links use page_type=venue",
  },
  {
    surface: "Watch landing /watch",
    pageType: "other",
    events: ["cta_click"],
    notes: "pick_city, big_match; hub links use page_type=venue",
  },
  {
    surface: "Play city/sport /play/{sport}/{city}",
    pageType: "play_city_sport",
    events: ["cta_click", "share_click", "conversion_fallback", "generate_lead"],
    notes: "ConversionKit hero+sticky; CoverageNotify on empty",
  },
  {
    surface: "Watch city/sport /watch/...",
    pageType: "watch_city_sport",
    events: ["cta_click", "conversion_fallback", "generate_lead"],
    notes: "ConversionKit hero+sticky; venue cards open_venue; CoverageNotify",
  },
  {
    surface: "Guides /guides/...",
    pageType: "guide",
    events: ["cta_click", "share_click"],
    notes: "ConversionKit + mid/end CtaPair; venue cards",
  },
  {
    surface: "Event /events/[slug]",
    pageType: "event",
    events: [
      "deep_link_land",
      "cta_click",
      "share_click",
      "conversion_fallback",
      "generate_lead",
    ],
    notes: "DeepLinkLand, ConversionKit, ReserveLink, CoverageNotify",
  },
  {
    surface: "Venue /venues/[slug]",
    pageType: "venue",
    events: ["deep_link_land", "cta_click", "share_click"],
    notes: "DeepLinkLand, ConversionKit, contact icons, directions, Reserve",
  },
  {
    surface: "Venues hub /venues",
    pageType: "venue",
    events: ["cta_click"],
    notes: "VenueHubTrackedLink directory CTAs",
  },
  {
    surface: "Sport /sports/[sport]",
    pageType: "sport",
    events: ["generate_lead"],
    notes: "FollowSignup email band",
  },
  {
    surface: "Series /series/[series]",
    pageType: "series",
    events: ["generate_lead"],
    notes: "FollowSignup email band",
  },
  {
    surface: "Padel scorecard /play?mode=padel",
    pageType: "scorecard",
    events: ["game_start", "game_lock", "share_click"],
    activation: ["padel_match_create", "padel_match_lock"],
    notes: "Record opens capture; save locks; PostActionShare after lock",
  },
  {
    surface: "Roadmap /roadmap",
    pageType: "roadmap",
    events: ["roadmap_vote"],
    notes: "Vote success",
  },
] as const;
