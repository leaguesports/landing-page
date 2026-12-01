"use client";

import { track, type PageType } from "@/lib/analytics/track";

export function ReserveLink({
  href,
  pageType,
  slug,
  sport,
  className,
  venueName,
  label = "Reserve",
}: {
  href: string;
  pageType: PageType;
  slug?: string | null;
  sport?: string | null;
  className: string;
  venueName: string;
  label?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label={`Reserve or enquire at ${venueName}`}
      onClick={() => {
        track("cta_click", {
          page_type: pageType,
          cta_slot: "inline",
          cta_id: "reserve",
          ...(slug ? { slug } : {}),
          ...(sport ? { sport } : {}),
        });
      }}
    >
      {label}
    </a>
  );
}
