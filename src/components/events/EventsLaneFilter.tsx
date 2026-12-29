import {
  EVENT_LANE_LABELS,
  EVENT_LANES,
  type EventLane,
} from "@/lib/events/lanes";
import { eventsListHref } from "@/lib/events/scope";
import type { EventsCityCode } from "@/lib/sports/events-city";
import Link from "next/link";

export function EventsLaneFilter({
  lane,
  sport,
  city,
}: {
  lane: EventLane;
  sport?: string | null;
  city?: EventsCityCode | null;
}) {
  return (
    <nav
      aria-label="Choose broadcasts, attend, or enter"
      className="flex flex-wrap gap-2"
    >
      {EVENT_LANES.map((item) => {
        const active = item === lane;
        return (
          <Link
            key={item}
            href={eventsListHref({ kind: item, sport, city })}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold transition-colors ${
              active
                ? "bg-zinc-950 text-white"
                : "border border-zinc-200 bg-white text-zinc-800 hover:border-zinc-950"
            }`}
          >
            {EVENT_LANE_LABELS[item]}
          </Link>
        );
      })}
    </nav>
  );
}
