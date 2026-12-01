import { KickoffCountdown } from "@/components/specials/KickoffCountdown";
import type { WeekendStripCard } from "@/lib/specials/weekend";
import Link from "next/link";

/** Horizontal "This weekend" strip. Renders nothing when the next 7 days are empty. */
export function ThisWeekendStrip({ cards }: { cards: readonly WeekendStripCard[] }) {
  if (cards.length === 0) return null;

  return (
    <section aria-label="This weekend" className="border-b border-white/10">
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        <h2 className="font-display text-3xl tracking-wide text-white">This weekend</h2>
        <div className="-mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {cards.map((card) => (
            <Link
              key={card.id}
              href={card.href}
              className="w-[17.5rem] shrink-0 snap-start rounded-2xl border border-white/10 bg-white/5 p-4 transition-colors hover:border-white/30"
            >
              <p className="font-display text-2xl leading-none tracking-wide text-white">
                {card.title}
              </p>
              <div className="mt-2">
                <KickoffCountdown startsAt={card.startsAt} timeLabel={card.timeLabel} />
              </div>
              {card.specials.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {card.specials.map((special) => (
                    <li key={special.id} className="text-sm leading-relaxed text-zinc-300">
                      <span className="font-medium text-white">{special.title}</span>
                      {special.offer ? <span> — {special.offer}</span> : null}
                      {special.venueName ? (
                        <span className="mt-0.5 block text-xs text-zinc-400">{special.venueName}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : null}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
