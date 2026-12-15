import { discoverEventsHref } from "@/lib/events/scope";
import type { IntentKind } from "@/lib/intent/paths";
import { intentPath } from "@/lib/intent/paths";
import Link from "next/link";

type IntentHubProps = {
  intent: IntentKind;
  activityName?: string | null;
  activitySlug?: string | null;
};

export function IntentHub({
  intent,
  activityName,
  activitySlug,
}: IntentHubProps) {
  const isWatch = intent === "watch";
  const accent = "text-emerald-800";
  const wash = "from-zinc-50 via-zinc-50 to-white";
  const glow = "bg-transparent";

  return (
    <section className="relative overflow-hidden border-b border-zinc-100">
      <div className={`absolute inset-0 bg-linear-to-br ${wash}`} />
      <div
        className={`pointer-events-none absolute -right-20 top-10 h-72 w-72 rounded-full ${glow} blur-3xl`}
      />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <p
          className={`mb-3 text-xs font-semibold uppercase tracking-[0.2em] ${accent}`}
        >
          {isWatch ? "Bars & fan zones" : "Courts & clubs"}
        </p>
        <h1 className="font-display max-w-4xl text-5xl tracking-wide text-zinc-950 sm:text-6xl lg:text-7xl">
          Find somewhere to{" "}
          <span className={accent}>{isWatch ? "watch" : "play"}</span>
          {activityName ? (
            <>
              <br />
              <span className="text-zinc-950">{activityName}</span>
            </>
          ) : null}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-600">
          {activitySlug
            ? isWatch
              ? "Pick a suburb below to see venues screening this activity with live screens."
              : "Pick a suburb below to see venues hosting this sport."
            : isWatch
              ? "Start with a sport or series, then choose an area to see bars and fan zones near you."
              : "Start with a sport, then choose an area to see courts and clubs near you."}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {!activitySlug ? (
            <a
              href="#browse"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              Choose a sport
            </a>
          ) : null}
          <Link
            href="/venues"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-zinc-200 px-6 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            Search by venue name
          </Link>
          {isWatch ? (
            <Link
              href={discoverEventsHref(activitySlug)}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-zinc-200 px-6 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-800 hover:text-white"
            >
              Upcoming fixtures
            </Link>
          ) : (
            <Link
              href={intentPath("play", "padel")}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-zinc-200 px-6 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-800 hover:text-white"
            >
              Play padel
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
