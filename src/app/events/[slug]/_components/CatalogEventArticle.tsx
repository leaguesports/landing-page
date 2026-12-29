import {
  catalogEventHref,
  catalogJsonLd,
  catalogLaneLabel,
  formatCatalogDates,
  listCatalogEvents,
  type CatalogEvent,
} from "@/lib/attend-events/catalog";
import { eventsListHref } from "@/lib/events/scope";
import { getSiteBaseUrl } from "@/lib/site-url";
import Link from "next/link";

export function CatalogEventArticle({ event }: { event: CatalogEvent }) {
  const laneHref = eventsListHref({
    kind: event.lane,
    sport: event.sportSlug,
  });
  const related = listCatalogEvents({ lane: event.lane })
    .filter((item) => item.slug !== event.slug)
    .slice(0, 3);
  const jsonLd = catalogJsonLd(event, getSiteBaseUrl());
  const laneLabel = catalogLaneLabel(event.lane);

  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-sm text-zinc-500">
          <Link href="/events" className="hover:text-zinc-950">
            Events
          </Link>
          <span aria-hidden="true"> / </span>
          <Link href={laneHref} className="hover:text-zinc-950">
            {laneLabel}
          </Link>
        </p>
        <p className="mt-5 text-xs font-semibold tracking-[0.16em] text-zinc-500 uppercase">
          {event.sportName} · {laneLabel}
        </p>
        <h1 className="font-display mt-2 text-4xl text-zinc-950 sm:text-5xl">
          {event.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-700">
          {event.place}
          <span aria-hidden="true"> · </span>
          {formatCatalogDates(event)}
        </p>
        <p className="mt-3 text-base leading-relaxed text-zinc-700">
          {event.summary}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {event.ticketUrl ? (
            <a
              href={event.ticketUrl}
              className="inline-flex min-h-11 items-center rounded-full bg-zinc-950 px-4 text-sm font-semibold text-white"
              rel="noreferrer"
              target="_blank"
            >
              {event.ticketLabel ?? "Tickets"}
            </a>
          ) : null}
          <a
            href={event.officialUrl}
            className="inline-flex min-h-11 items-center rounded-full border border-zinc-300 px-4 text-sm font-semibold text-zinc-950"
            rel="noreferrer"
            target="_blank"
          >
            {event.officialLabel}
          </a>
        </div>

        <section className="mt-10">
          <h2 className="font-display text-2xl">Why go</h2>
          <p className="mt-3 text-base leading-relaxed text-zinc-700">
            {event.whyGo}
          </p>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl">What to expect</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-zinc-700">
            {event.expect.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl">
            {event.lane === "enter" ? "How to take part" : "How to attend"}
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-zinc-700">
            {event.experience.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl">Venue</h2>
          <p className="mt-3 text-base font-medium text-zinc-950">
            {event.venueName}
          </p>
          <p className="mt-1 text-base leading-relaxed text-zinc-700">
            {event.venueDetail}
          </p>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl">Plan the day</h2>
          <div className="mt-4 space-y-5">
            {event.logistics.map((note) => (
              <div key={note.heading}>
                <h3 className="text-base font-semibold text-zinc-950">
                  {note.heading}
                </h3>
                <p className="mt-1 text-base leading-relaxed text-zinc-700">
                  {note.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {event.costs.length > 0 ? (
          <section className="mt-10">
            <h2 className="font-display text-2xl">Costs</h2>
            <dl className="mt-4 divide-y divide-zinc-100 border-y border-zinc-100">
              {event.costs.map((cost) => (
                <div
                  key={cost.label}
                  className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-6"
                >
                  <dt className="text-sm text-zinc-700">{cost.label}</dt>
                  <dd className="text-sm font-medium text-zinc-950">
                    {cost.price}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        <section className="mt-10">
          <h2 className="font-display text-2xl">Questions</h2>
          <div className="mt-4 space-y-5">
            {event.faqs.map((faq) => (
              <div key={faq.question}>
                <h3 className="text-base font-semibold text-zinc-950">
                  {faq.question}
                </h3>
                <p className="mt-1 text-base leading-relaxed text-zinc-700">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-10 text-sm text-zinc-500">
          Last checked {formatChecked(event.lastChecked)}. Dates, prices, and
          session times can change — confirm with {event.officialLabel} before
          you travel.
        </p>

        {related.length > 0 ? (
          <section className="mt-12 border-t border-zinc-100 pt-8">
            <h2 className="font-display text-2xl">More to {event.lane}</h2>
            <ul className="mt-4 space-y-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={catalogEventHref(item.slug)}
                    className="text-base font-medium text-zinc-950 hover:underline"
                  >
                    {item.title}
                  </Link>
                  <span className="mt-0.5 block text-sm text-zinc-600">
                    {formatCatalogDates(item)} · {item.place}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
    </div>
  );
}

function formatChecked(day: string): string {
  const parsed = new Date(`${day}T12:00:00+02:00`);
  if (Number.isNaN(parsed.getTime())) return day;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Johannesburg",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}
