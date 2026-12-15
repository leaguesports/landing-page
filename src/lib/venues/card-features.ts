import { venueAmenityShown } from "./watch-chrome.ts";

export type VenueCardFlags = {
  has_generator_backup?: boolean | null;
  has_big_screens?: boolean | null;
  has_live_audio?: boolean | null;
  has_food_menu?: boolean | null;
  has_outdoor_area?: boolean | null;
  has_parking?: boolean | null;
};

const ORDER: { key: keyof VenueCardFlags; label: string }[] = [
  { key: "has_generator_backup", label: "Backup power" },
  { key: "has_big_screens", label: "Big screens" },
  { key: "has_live_audio", label: "Sound on" },
  { key: "has_food_menu", label: "Food" },
  { key: "has_outdoor_area", label: "Outdoor" },
  { key: "has_parking", label: "Parking" },
];

/**
 * Short plain-text feature list for venue cards, most useful first.
 * Watch-only amenities drop out on Play cards.
 */
export function venueCardFeatures(
  venue: VenueCardFlags,
  options: { supportsWatch: boolean; limit?: number },
): string[] {
  return ORDER.filter(({ key }) =>
    venueAmenityShown(key, venue[key], options.supportsWatch),
  )
    .map(({ label }) => label)
    .slice(0, options.limit ?? 3);
}
