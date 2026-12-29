import {
  catalogEventHref,
  catalogLaneLabel,
  formatCatalogDates,
  type CatalogEvent,
} from "@/lib/attend-events/catalog";
import Link from "next/link";

export function CatalogEventList({ events }: { events: CatalogEvent[] }) {
  return (
    <ul className="divide-y divide-zinc-100">
      {events.map((event) => (
        <li key={event.slug}>
          <Link
            href={catalogEventHref(event.slug)}
            className="grid gap-1 py-4 transition-colors hover:text-zinc-700 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-6"
          >
            <span>
              <span className="block text-base font-semibold text-zinc-950">
                {event.title}
              </span>
              <span className="mt-1 block text-sm text-zinc-600">
                {event.sportName} · {event.place}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-zinc-600">
                {event.summary}
              </span>
            </span>
            <span className="text-sm font-medium text-zinc-800 sm:text-right">
              <span className="block">{formatCatalogDates(event)}</span>
              <span className="mt-1 block text-xs font-semibold tracking-wide text-zinc-500 uppercase">
                {catalogLaneLabel(event.lane)}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
