import type { WatchGuideLink } from "@/lib/intent/watch-screenings";
import Link from "next/link";

/**
 * Below the venue list, above FAQ. Guides, sibling sport hubs, and claim.
 */
export function WatchCityFooter({
  relatedGuides,
  siblings,
  surface = "dark",
}: {
  relatedGuides: WatchGuideLink[];
  siblings: { href: string; label: string }[];
  surface?: "dark" | "light";
}) {
  const light = surface === "light";
  return (
    <section
      className={
        light
          ? "border-t border-zinc-200 px-4 py-12 sm:px-6 lg:px-8"
          : "border-t border-white/5 px-4 py-12 sm:px-6 lg:px-8"
      }
      data-watch-footer=""
    >
      <div className="mx-auto max-w-7xl space-y-10">
        {relatedGuides.length > 0 ? (
          <div data-watch-related-guides="">
            <h2
              className={
                light
                  ? "font-display text-2xl tracking-wide text-zinc-950 sm:text-3xl"
                  : "font-display text-2xl tracking-wide text-white sm:text-3xl"
              }
            >
              Related guides
            </h2>
            <ul className="mt-4 space-y-2">
              {relatedGuides.map((guide) => (
                <li key={guide.href}>
                  <Link
                    href={guide.href}
                    className={
                      light
                        ? "text-sm font-medium text-zinc-950 hover:text-emerald-800"
                        : "text-sm font-medium text-emerald-300 hover:text-white"
                    }
                  >
                    {guide.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {siblings.length > 0 ? (
          <div data-watch-sibling-sports="">
            <h2
              className={
                light
                  ? "font-display text-2xl tracking-wide text-zinc-950 sm:text-3xl"
                  : "font-display text-2xl tracking-wide text-white sm:text-3xl"
              }
            >
              Other sports
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {siblings.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={
                      light
                        ? "inline-flex rounded-full border border-zinc-300 bg-white px-3.5 py-1.5 text-sm text-zinc-800 transition-colors hover:border-zinc-950"
                        : "inline-flex rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-sm text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
                    }
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <p>
          <Link
            href="/claim"
            className={
              light
                ? "text-sm font-medium text-zinc-950 hover:text-emerald-800"
                : "text-sm font-medium text-emerald-300 hover:text-white"
            }
          >
            List your venue
          </Link>
        </p>
      </div>
    </section>
  );
}
