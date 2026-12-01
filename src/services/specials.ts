import { cache } from "react";
import { WEEKEND_WINDOW_MS } from "@/lib/specials/match";
import { SPECIALS_QUERY } from "@/lib/specials/query";
import { sanityImageUrl } from "@/lib/venues/photo";
import type { SanityImageSource } from "@sanity/image-url";
import { sanityClient } from "@/sanity/client";
import type { VenueSpecial } from "@/sanity/schemaTypes/special";

type SpecialRow = {
  id?: unknown;
  title?: unknown;
  offer?: unknown;
  startsAt?: unknown;
  endsAt?: unknown;
  bookingUrl?: unknown;
  whatsappNumber?: unknown;
  image?: { alt?: unknown; asset?: unknown } | null;
  venueSlug?: unknown;
  venueName?: unknown;
  eventSlug?: unknown;
  eventTitle?: unknown;
  eventStartsAt?: unknown;
};

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function iso(value: unknown): string | null {
  const raw = text(value);
  if (!raw) return null;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

function parseSpecial(row: SpecialRow): VenueSpecial | null {
  const venueSlug = text(row.venueSlug);
  const startsAt = iso(row.startsAt);
  const endsAt = iso(row.endsAt);
  const id = text(row.id);
  if (!id || !venueSlug || !startsAt || !endsAt) return null;
  const imageAlt = text(row.image?.alt) || null;
  const imageSource =
    row.image && typeof row.image === "object"
      ? (row.image as SanityImageSource)
      : undefined;
  const imageUrl = sanityImageUrl(imageSource, { width: 960, height: 540 }) ?? null;
  return {
    id,
    title: text(row.title),
    offer: text(row.offer),
    startsAt,
    endsAt,
    bookingUrl: text(row.bookingUrl) || null,
    whatsappNumber: text(row.whatsappNumber) || null,
    imageUrl,
    imageAlt,
    venueSlug,
    venueName: text(row.venueName) || venueSlug,
    eventSlug: text(row.eventSlug) || null,
    eventTitle: text(row.eventTitle) || null,
    eventStartsAt: iso(row.eventStartsAt),
  };
}

function sanityConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID &&
      process.env.NEXT_PUBLIC_SANITY_DATASET,
  );
}

/**
 * Specials overlapping the next week. Missing schema or an empty dataset
 * returns [] so event, watch, and venue pages render as they do today.
 */
export async function getSpecials(now: Date = new Date()): Promise<VenueSpecial[]> {
  if (!sanityConfigured()) return [];
  const until = new Date(now.getTime() + WEEKEND_WINDOW_MS).toISOString();
  try {
    const rows = await sanityClient.fetch<SpecialRow[]>(SPECIALS_QUERY, {
      now: now.toISOString(),
      until,
    });
    return (rows ?? []).flatMap((row) => {
      const special = parseSpecial(row);
      return special ? [special] : [];
    });
  } catch (error) {
    console.error("[specials] fetch failed", error);
    return [];
  }
}

/** One specials read per request, shared by event, watch, and venue pages. */
export const loadSpecials = cache(() => getSpecials());
