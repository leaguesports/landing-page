import {
  EVENTS_CITY_FILTERS,
  type EventsCityCode,
} from "@/lib/sports/events-city";
import { eventsListHref, type EventsListKind } from "@/lib/events/scope";
import Link from "next/link";

function chipClass(active: boolean): string {
  return `inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
    active
      ? "bg-zinc-950 text-white"
      : "border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-950 hover:text-zinc-950"
  }`;
}

export function EventsCityFilter({
  city,
  sport,
  kind,
}: {
  city: EventsCityCode | null;
  sport?: string | null;
  kind?: EventsListKind | null;
}) {
  return (
    <nav
      aria-label="Filter events by city"
      className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <Link
        href={eventsListHref({ sport, kind })}
        className={chipClass(city === null)}
      >
        All cities
      </Link>
      {EVENTS_CITY_FILTERS.map((item) => (
        <Link
          key={item.code}
          href={eventsListHref({ sport, city: item.code, kind })}
          className={chipClass(city === item.code)}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
