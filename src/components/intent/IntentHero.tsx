import { ConversionKit } from "@/components/conversion/ConversionKit";
import type { CtaMatrix } from "@/lib/conversion/cta-matrix";
import type { IntentAmenityStat } from "@/lib/intent/enrichment";
import type { IntentActivity } from "@/lib/intent/activity";
import type { IntentKind } from "@/lib/intent/paths";

type IntentHeroProps = {
  intent: IntentKind;
  activity: IntentActivity;
  locationTitle: string;
  locationSlug: string;
  heading: string;
  introParagraphs: string[];
  venueCount: number;
  amenityStats?: IntentAmenityStat[];
  matrix: CtaMatrix;
  sourcePage: string;
};

export function IntentHero({
  intent,
  activity,
  locationTitle,
  heading,
  introParagraphs,
  venueCount,
  amenityStats = [],
  matrix,
  locationSlug,
  sourcePage,
}: IntentHeroProps) {
  const accent = intent === "watch" ? "text-sky-700" : "text-emerald-700";
  const wash =
    intent === "watch"
      ? "from-sky-50 via-white to-white"
      : "from-emerald-50 via-white to-white";
  const glow = intent === "watch" ? "bg-sky-200/40" : "bg-emerald-50";
  const verb = intent === "watch" ? "Watch" : "Play";

  return (
    <section className="relative overflow-hidden border-b border-zinc-100">
      <div className={`absolute inset-0 bg-linear-to-br ${wash}`} />
      <div
        className={`pointer-events-none absolute right-0 top-1/4 h-80 w-80 rounded-full ${glow} blur-3xl`}
      />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <p
          className={`mb-3 text-xs font-semibold uppercase tracking-[0.2em] ${accent}`}
        >
          {verb} · {locationTitle}
        </p>
        <h1 className="font-display max-w-4xl text-4xl tracking-wide text-zinc-950 sm:text-5xl lg:text-6xl">
          {heading}
        </h1>

        <div className="mt-5 max-w-2xl space-y-3 text-base leading-relaxed text-zinc-600">
          {introParagraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 48)}>{paragraph}</p>
          ))}
        </div>

        {(venueCount > 0 || amenityStats.length > 0) && (
          <ul
            className="mt-6 flex flex-wrap gap-2"
            aria-label="Listing highlights"
          >
            <li className="inline-flex rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800">
              {venueCount} {venueCount === 1 ? "venue" : "venues"}
            </li>
            {(intent === "watch"
              ? amenityStats.filter(
                  (stat) => stat.key === "screens" || stat.key === "parking",
                )
              : amenityStats.slice(0, 4)
            ).map((stat) => (
              <li
                key={stat.key}
                className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-medium ${
                  intent === "watch"
                    ? "border-sky-200 bg-sky-50 text-sky-900"
                    : "border-emerald-200 bg-emerald-50 text-emerald-900"
                }`}
              >
                {intent === "watch"
                  ? stat.key === "screens"
                    ? `${stat.count} with screens`
                    : `${stat.count} with parking`
                  : stat.label}
              </li>
            ))}
            <li className="inline-flex rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-600">
              {activity.name}
            </li>
          </ul>
        )}

        <div className="mt-8">
          <ConversionKit
            surface="light"
            matrix={matrix}
            tone={intent === "watch" ? "watch" : "play"}
            sport={activity.sportSlug || activity.slug}
            sportName={activity.name}
            city={locationSlug}
            cityName={locationTitle}
            sourcePage={sourcePage}
            pageKey={`${intent}:${activity.slug}:${locationSlug}`}
            pageType={
              intent === "watch" ? "watch_city_sport" : "play_city_sport"
            }
            showSticky
            showFallback={false}
          />
        </div>
      </div>
    </section>
  );
}
