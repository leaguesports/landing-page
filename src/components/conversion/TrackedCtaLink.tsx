"use client";

import { track, type CtaSlot, type PageType } from "@/lib/analytics/track";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

function isExternal(href: string): boolean {
  return (
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:")
  );
}

/**
 * Fire `cta_click` on navigation CTAs that sit outside ConversionKit.
 * Keeps page_type / cta_slot / cta_id consistent with the GA4 helper.
 */
export function TrackedCtaLink({
  href,
  ctaId,
  pageType,
  slot = "inline",
  children,
  className,
  style,
  sport,
  city,
  slug,
  target,
  rel,
  "aria-label": ariaLabel,
}: {
  href: string;
  ctaId: string;
  pageType: PageType;
  slot?: CtaSlot;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  sport?: string | null;
  city?: string | null;
  slug?: string | null;
  target?: string;
  rel?: string;
  "aria-label"?: string;
}) {
  function onClick() {
    track("cta_click", {
      page_type: pageType,
      cta_slot: slot,
      cta_id: ctaId,
      ...(sport ? { sport } : {}),
      ...(city ? { city } : {}),
      ...(slug ? { slug } : {}),
    });
  }

  const dataProps = {
    "data-cta-slot": slot,
    "data-cta-id": ctaId,
    "data-page-type": pageType,
  } as const;

  if (isExternal(href)) {
    return (
      <a
        href={href}
        className={className}
        style={style}
        onClick={onClick}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        {...dataProps}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={className}
      style={style}
      onClick={onClick}
      aria-label={ariaLabel}
      {...dataProps}
    >
      {children}
    </Link>
  );
}
