import type { IntentKind } from "@/lib/intent/paths";

type IntentHubProps = {
  intent: IntentKind;
  activityName?: string | null;
  activitySlug?: string | null;
};

/** Sport page header: same shape as the city pages' header. */
export function IntentHub({ intent, activityName }: IntentHubProps) {
  const isWatch = intent === "watch";
  const verb = isWatch ? "Watch" : "Play";
  const name = activityName ?? "sport";

  return (
    <section className="border-b border-zinc-100 bg-linear-to-br from-zinc-50 via-zinc-50 to-white px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-emerald-800 uppercase">
          {verb} · {isWatch ? "Bars & fan zones" : "Courts & clubs"}
        </p>
        <h1 className="font-display max-w-4xl text-4xl tracking-wide text-zinc-950 sm:text-5xl lg:text-6xl">
          {isWatch ? `Where to watch ${name}` : `Where to play ${name}`}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600">
          {isWatch
            ? `Pick a city to see every bar and fan zone showing ${name}.`
            : `Pick a city to see every court, club and venue for ${name}.`}
        </p>
      </div>
    </section>
  );
}
