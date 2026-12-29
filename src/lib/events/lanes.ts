import {
  catalogSportName,
  catalogSportsForLane,
} from "../attend-events/catalog.ts";
import type { CatalogLane } from "../attend-events/types.ts";
import { parseEventsSportParam, eventsSportName } from "./scope.ts";
import type { EventsCityCode } from "../sports/events-city.ts";


export const EVENT_LANES = ["broadcasts", "attend", "enter"] as const;
export type EventLane = (typeof EVENT_LANES)[number];

export const EVENT_LANE_LABELS: Record<EventLane, string> = {
  broadcasts: "Broadcasts",
  attend: "Attend",
  enter: "Enter",
};

const LANE_ALIASES: Record<string, EventLane> = {
  broadcasts: "broadcasts",
  broadcast: "broadcasts",
  fixtures: "broadcasts",
  fixture: "broadcasts",
  watch: "broadcasts",
  attend: "attend",
  go: "attend",
  spectator: "attend",
  enter: "enter",
  participate: "enter",
  race: "enter",
};

function firstParam(
  raw: string | string[] | null | undefined,
): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const trimmed = value?.trim().toLowerCase();
  return trimmed ? trimmed : null;
}

export function parseEventLane(
  raw: string | string[] | null | undefined,
): EventLane | null {
  const value = firstParam(raw);
  if (!value) return null;
  return LANE_ALIASES[value] ?? null;
}

export function isCatalogLane(lane: EventLane): lane is CatalogLane {
  return lane === "attend" || lane === "enter";
}

/** Catalog sports that are not already hub sports, such as cycling. */
export function parseEventsListSport(
  raw: string | string[] | null | undefined,
): string | null {
  const catalog = parseEventsSportParam(raw);
  if (catalog) return catalog;
  const value = firstParam(raw);
  if (!value) return null;
  if (catalogSportName(value)) return value;
  return null;
}

/**
 * `/events` stays the broadcast list unless `?kind=` asks for Attend or Enter.
 * A sport with no fixtures can still open those lanes from the sport page.
 */
export function resolveEventLane(input: {
  kind?: string | string[] | null;
}): EventLane {
  return parseEventLane(input.kind) ?? "broadcasts";
}

export function eventsListSportName(sport: string | null): string | null {
  if (!sport) return null;
  return eventsSportName(sport) ?? catalogSportName(sport);
}

export function eventLaneCopy(input: {
  lane: EventLane;
  sport?: string | null;
  cityLabel?: string | null;
}): {
  title: string;
  description: string;
  heading: string;
  sub: string;
} {
  const sportName = eventsListSportName(input.sport ?? null);
  const city = input.cityLabel?.trim() || null;
  const place = city ? ` in ${city}` : "";

  if (input.lane === "attend") {
    const heading = sportName ? `${sportName} events to attend` : "Events to attend";
    return {
      title: heading,
      description: `Spectator events${place}${sportName ? ` for ${sportName.toLowerCase()}` : ""} — dates, venues, and how to get there.`,
      heading,
      sub: `Go to the ground, circuit, or course.${city ? ` Showing ${city} and nearby.` : ""}`,
    };
  }

  if (input.lane === "enter") {
    const heading = sportName ? `${sportName} events to enter` : "Events to enter";
    return {
      title: heading,
      description: `Races and tours you can enter${place}${sportName ? ` in ${sportName.toLowerCase()}` : ""}.`,
      heading,
      sub: `Mass rides, runs, and river races.${city ? ` Showing ${city} and nearby.` : ""}`,
    };
  }

  return {
    title: "",
    description: "",
    heading: "",
    sub: "",
  };
}

export function laneSportChips(input: {
  lane: EventLane;
  sport?: string | null;
  city?: EventsCityCode | null;
  hrefFor: (sport: string | null) => string;
  now?: Date;
}): { slug: string | null; label: string; href: string; active: boolean }[] {
  if (!isCatalogLane(input.lane)) return [];
  const sports = catalogSportsForLane(input.lane, {
    city: input.city,
    now: input.now,
  });
  const active = input.sport ?? null;
  return [
    {
      slug: null,
      label: "All",
      href: input.hrefFor(null),
      active: active === null,
    },
    ...sports.map((sport) => ({
      slug: sport.slug,
      label: sport.name,
      href: input.hrefFor(sport.slug),
      active: active === sport.slug,
    })),
  ];
}
