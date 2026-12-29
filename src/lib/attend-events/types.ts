import type { EventsCityCode } from "../sports/events-city.ts";

/** How someone takes part. Broadcasts stay on the fixture feed. */
export const CATALOG_LANES = ["attend", "enter"] as const;
export type CatalogLane = (typeof CATALOG_LANES)[number];

export type CatalogFaq = {
  question: string;
  answer: string;
};

export type CatalogCost = {
  label: string;
  price: string;
};

export type CatalogNote = {
  heading: string;
  body: string;
};

export type CatalogEvent = {
  slug: string;
  title: string;
  lane: CatalogLane;
  sportSlug: string;
  sportName: string;
  /** Human place line, e.g. "Kyalami, Midrand". */
  place: string;
  cityLabel: string;
  /** Metro filters this event should appear under. Empty means national only. */
  cityCodes: readonly EventsCityCode[];
  venueName: string;
  venueDetail: string;
  /** SA calendar days, inclusive. */
  startsOn: string;
  endsOn: string;
  /** Sort key. Local start, stored as ISO. */
  startsAt: string;
  endsAt: string;
  summary: string;
  whyGo: string;
  expect: readonly string[];
  experience: readonly string[];
  logistics: readonly CatalogNote[];
  costs: readonly CatalogCost[];
  faqs: readonly CatalogFaq[];
  officialUrl: string;
  officialLabel: string;
  ticketUrl?: string;
  ticketLabel?: string;
  lastChecked: string;
  seoTitle: string;
  seoDescription: string;
};

export type CatalogSport = {
  slug: string;
  name: string;
};
