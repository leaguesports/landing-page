"use client";

import { TrackedCtaLink } from "@/components/conversion/TrackedCtaLink";
import type { ReactNode } from "react";

/** Venue hub CTAs — thin wrapper so existing call sites keep working. */
export function VenueHubTrackedLink({
  href,
  ctaId,
  children,
  className,
  sport,
  city,
  slug,
}: {
  href: string;
  ctaId: string;
  children: ReactNode;
  className?: string;
  sport?: string | null;
  city?: string | null;
  slug?: string | null;
}) {
  return (
    <TrackedCtaLink
      href={href}
      ctaId={ctaId}
      pageType="venue"
      slot="inline"
      className={className}
      sport={sport}
      city={city}
      slug={slug}
    >
      {children}
    </TrackedCtaLink>
  );
}
