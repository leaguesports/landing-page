/**
 * Per-slug title and meta description overrides. Code wins over Sanity
 * `metadata` when both are set — use for targeted SEO fixes.
 */

export type VenueSeoOverride = {
  title: string;
  description: string;
};

const VENUE_SEO_OVERRIDES: Readonly<Record<string, VenueSeoOverride>> = {
  "irene-country-club": {
    title:
      "Irene Country Club, Pretoria: Book Golf, Tennis, Squash & Padel | LeagueSports",
    description:
      "Book tee times, tennis, squash and padel at Irene Country Club in Irene, Pretoria. 18-hole golf, driving range and Foresters on site.",
  },
};

export function venueSeoOverride(
  slug: string | null | undefined,
): VenueSeoOverride | null {
  const key = slug?.trim().toLowerCase() ?? "";
  return VENUE_SEO_OVERRIDES[key] ?? null;
}