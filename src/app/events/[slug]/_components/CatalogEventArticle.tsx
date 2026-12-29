import { IconPattern } from "@/components/decor/SportPatterns";
import {
  CatalogEventList,
} from "@/components/events/CatalogEventList";
import {
  Crumbs,
  GhostButton,
  Pill,
  kitType,
  wrap,
} from "@/components/follow/FollowKit";
import {
  catalogJsonLd,
  catalogLaneLabel,
  formatCatalogDates,
  listCatalogEvents,
  type CatalogEvent,
} from "@/lib/attend-events/catalog";
import { eventsListHref } from "@/lib/events/scope";
import { getSiteBaseUrl } from "@/lib/site-url";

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
  const longTitle = event.title.length > 28;

  return (
    <div className="min-h-screen bg-white pb-20 text-[#0b0f0c]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="overflow-hidden">
        <header className="relative">
          <IconPattern
            color="#0b0f0c"
            opacity={0.05}
            className="[mask-image:linear-gradient(90deg,black,transparent_55%)]"
          />
          <div
            className={`${wrap} relative grid items-end gap-10 pt-8 pb-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(16rem,0.8fr)] lg:pt-12 lg:pb-16`}
          >
            <div className="relative z-10 min-w-0">
              <Crumbs
                items={[
                  ["Events", "/events"],
                  [laneLabel, laneHref],
                  [event.title, null],
                ]}
              />
              <div className="mt-5 flex flex-wrap gap-2">
                <Pill>{event.sportName}</Pill>
                <Pill dot={false}>{laneLabel}</Pill>
              </div>
              <h1
                className={`${kitType} mt-5 leading-[0.85] ${
                  longTitle
                    ? "text-[2.4rem] sm:text-[4.2rem]"
                    : "text-[3.2rem] sm:text-[5.5rem]"
                }`}
              >
                {event.title}
              </h1>
              <p className="mt-4 max-w-2xl text-base font-semibold opacity-80 sm:text-lg">
                {event.summary}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {event.ticketUrl ? (
                  <a
                    href={event.ticketUrl}
                    className="inline-flex min-h-12 items-center rounded-full bg-[var(--color-brand)] px-6 font-black text-[#0b0f0c] uppercase italic"
                    rel="noreferrer"
                    target="_blank"
                  >
                    {event.ticketLabel ?? "Tickets"}
                  </a>
                ) : null}
                <a
                  href={event.officialUrl}
                  className="inline-flex min-h-12 items-center rounded-full bg-[#0b0f0c] px-6 font-black text-white uppercase italic"
                  rel="noreferrer"
                  target="_blank"
                >
                  {event.officialLabel}
                </a>
              </div>
            </div>

            <aside className="relative overflow-hidden rounded-3xl bg-[#0f1a14] p-6 text-white sm:p-7">
              <IconPattern
                color="#ffffff"
                opacity={0.08}
                size={18}
                gap={36}
                className="absolute inset-0"
              />
              <p className="relative text-xs font-black tracking-widest text-zinc-300 uppercase">
                {formatCatalogDates(event)}
              </p>
              <p className={`${kitType} relative mt-3 text-4xl leading-[0.9]`}>
                {event.venueName}
              </p>
              <p className="relative mt-3 text-sm font-semibold text-zinc-300">
                {event.place}
              </p>
              <p className="relative mt-2 text-sm leading-relaxed text-zinc-400">
                {event.venueDetail}
              </p>
            </aside>
          </div>
        </header>

        <div className={`${wrap} grid gap-12 pb-8 lg:grid-cols-[minmax(0,1fr)_18rem]`}>
          <div>
            <section>
              <h2 className={`${kitType} text-4xl leading-[0.9] sm:text-5xl`}>
                Why go
              </h2>
              <p className="mt-4 max-w-3xl text-base leading-relaxed font-medium opacity-80">
                {event.whyGo}
              </p>
            </section>

            <section className="mt-12">
              <h2 className={`${kitType} text-4xl leading-[0.9] sm:text-5xl`}>
                What to expect
              </h2>
              <ul className="mt-5 space-y-3">
                {event.expect.map((item) => (
                  <li
                    key={item}
                    className="rounded-2xl bg-zinc-100 px-4 py-3 text-sm leading-relaxed font-medium"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-12">
              <h2 className={`${kitType} text-4xl leading-[0.9] sm:text-5xl`}>
                {event.lane === "enter" ? "How to take part" : "How to attend"}
              </h2>
              <ul className="mt-5 space-y-3">
                {event.experience.map((item) => (
                  <li
                    key={item}
                    className="rounded-2xl bg-zinc-100 px-4 py-3 text-sm leading-relaxed font-medium"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-12">
              <h2 className={`${kitType} text-4xl leading-[0.9] sm:text-5xl`}>
                Plan the day
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {event.logistics.map((note) => (
                  <div
                    key={note.heading}
                    className="rounded-2xl border border-zinc-200 px-4 py-4"
                  >
                    <h3 className="text-sm font-black tracking-wide uppercase">
                      {note.heading}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed font-medium opacity-80">
                      {note.body}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-12">
              <h2 className={`${kitType} text-4xl leading-[0.9] sm:text-5xl`}>
                Questions
              </h2>
              <div className="mt-5 space-y-4">
                {event.faqs.map((faq) => (
                  <div key={faq.question} className="border-b border-zinc-100 pb-4">
                    <h3 className="text-base font-black">{faq.question}</h3>
                    <p className="mt-1 text-sm leading-relaxed font-medium opacity-80">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            {event.costs.length > 0 ? (
              <div className="rounded-3xl bg-zinc-100 p-5">
                <h2 className={`${kitType} text-3xl`}>Costs</h2>
                <dl className="mt-4 space-y-3">
                  {event.costs.map((cost) => (
                    <div key={cost.label}>
                      <dt className="text-xs font-black tracking-wide text-zinc-500 uppercase">
                        {cost.label}
                      </dt>
                      <dd className="mt-0.5 text-sm font-black">{cost.price}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
            <p className="mt-4 text-xs leading-relaxed font-medium text-zinc-500">
              Last checked {formatChecked(event.lastChecked)}. Dates, prices,
              and session times can change — confirm with {event.officialLabel}{" "}
              before you travel.
            </p>
            <div className="mt-5">
              <GhostButton href={laneHref}>More to {event.lane}</GhostButton>
            </div>
          </aside>
        </div>

        {related.length > 0 ? (
          <section className={`${wrap} border-t border-zinc-100 pt-10`}>
            <h2 className={`${kitType} text-4xl leading-[0.9] sm:text-5xl`}>
              More to {event.lane}
            </h2>
            <div className="mt-4">
              <CatalogEventList events={related} />
            </div>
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
