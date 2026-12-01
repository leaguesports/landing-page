"use client";

import { track, type PageType } from "@/lib/analytics/track";
import { RESERVE_LABEL } from "@/lib/specials/match";

export function ReserveLink({
  href,
  pageType,
  slug,
  sport,
  className,
}: {
  href: string;
  pageType: PageType;
  slug?: string | null;
  sport?: string | null;
  className: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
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
      {RESERVE_LABEL}
    </a>
  );
}
