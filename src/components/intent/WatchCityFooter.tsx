import type { WatchGuideLink } from "@/lib/intent/watch-screenings";
import Link from "next/link";

/**
 * Below the venue list, above FAQ. Guides, sibling sport hubs, and claim.
 */
export function WatchCityFooter({
  relatedGuides,
  siblings,
}: {
  relatedGuides: WatchGuideLink[];
  siblings: { href: string; label: string }[];
}) {
  return (
    <section
      className="border-t border-zinc-100 px-4 py-12 sm:px-6 lg:px-8"
      data-watch-footer=""
    >
      <div className="mx-auto max-w-7xl space-y-10">
        {relatedGuides.length > 0 ? (
          <div data-watch-related-guides="">
            <h2 className="font-display text-2xl tracking-wide text-zinc-950 sm:text-3xl">
              Related guides
            </h2>
            <ul className="mt-4 space-y-2">
              {relatedGuides.map((guide) => (
                <li key={guide.href}>
                  <Link
                    href={guide.href}
                    className="text-sm font-medium text-emerald-800 hover:text-zinc-950"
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
            <h2 className="font-display text-2xl tracking-wide text-zinc-950 sm:text-3xl">
              Other sports
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {siblings.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-sm text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950"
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
            className="text-sm font-medium text-emerald-800 hover:text-zinc-950"
          >
            List your venue
          </Link>
        </p>
      </div>
    </section>
  );
}
