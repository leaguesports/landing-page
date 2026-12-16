import type { TypedObject } from "@portabletext/types";
import type { SanityImageSource } from "@sanity/image-url";
import type { GolfCourseCms } from "@/types/golf-course";
import { decodeHtmlEntities } from "../lib/seo/html-entities.ts";
import {
  mapVenueGallery,
  type VenueGalleryImage,
} from "../lib/venues/gallery.ts";

export type VenueScreening = {
  title: string;
  /** ISO datetime or free-form display string from CMS */
  startsAt: string;
  setupTags?: string[];
};

export type Venue = {
  _id: string;
  name: string;
  slug: string;
  /** Portable Text from Sanity `blockContent`. */
  description: TypedObject[];
  /** Venue hero photo (targeted schema field `hero_image`). */
  hero_image?: SanityImageSource | null;
  /** Optional Sanity `gallery` images. Empty when the venue has none. */
  gallery?: VenueGalleryImage[];
  address: {
    street: string;
    suburb: string;
    city: string;
    province: string;
    postcode: string;
    country: string;
  };
  /** Play — sports hosted at the venue. */
  sports: {
    _id: string;
    name: string;
    slug?: string | null;
    image: SanityImageSource | undefined;
  }[];
  /** Watch — sports this venue broadcasts. */
  broadcasts: {
    _id: string;
    name: string;
    slug: string;
  }[];
  has_generator_backup?: boolean | null;
  has_big_screens?: boolean | null;
  has_live_audio?: boolean | null;
  has_craft_drafts?: boolean | null;
  has_food_menu?: boolean | null;
  has_outdoor_area?: boolean | null;
  has_parking?: boolean | null;
  is_verified?: boolean | null;
  claim_status?: "unclaimed" | "claim_pending" | "claimed" | null;
  rating?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  /** Voice number from `contact` / `contactInfo` / top-level `phone`. */
  phone?: string | null;
  /** Dedicated WhatsApp number. Not copied onto `phone`. */
  whatsapp?: string | null;
  /** `contactInfo.email`, with the same contact coalesce as phone. */
  email?: string | null;
  website?: string | null;
  /** Optional booking link. Absent on documents that have not added one. */
  bookingUrl?: string | null;
  upcoming_screenings?: VenueScreening[] | null;
  /** Hole-by-hole golf scorecard when the venue hosts golf. */
  golfCourse?: GolfCourseCms | null;
  /** Sanity `metadata` object. `title` may be unset; ogTitle and description often are. */
  metadata?: {
    title?: string | null;
    description?: string | null;
    ogTitle?: string | null;
    ogDescription?: string | null;
  } | null;
};

/** Full venue document for venue detail pages (watch/play from linked sports). */
export type VenueDetail = Venue;

export type VenueRow = {
  _id: string;
  name: string;
  slug: string | null;
  description: TypedObject[] | null;
  hero_image?: SanityImageSource | null;
  gallery?: unknown;
  address: Venue["address"] | null;
  sports: Venue["sports"] | null;
  broadcasts: Venue["broadcasts"] | null;
  has_generator_backup?: boolean | null;
  has_big_screens?: boolean | null;
  has_live_audio?: boolean | null;
  has_craft_drafts?: boolean | null;
  has_food_menu?: boolean | null;
  has_outdoor_area?: boolean | null;
  has_parking?: boolean | null;
  is_verified?: boolean | null;
  claim_status?: "unclaimed" | "claim_pending" | "claimed" | null;
  rating?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  bookingUrl?: string | null;
  upcoming_screenings?: VenueScreening[] | null;
  golfCourse?: GolfCourseCms | null;
  metadata?: Venue["metadata"];
};

/**
 * Fields the site reads, named to match issue #7 and existing GROQ.
 *
 * Targeted Sanity Venue schema (cms PR may land in parallel):
 * hero_image (photo field name is locked; no heroImage/hero aliases),
 * latitude/longitude, amenities.*, contact/contactInfo,
 * claim_status, upcoming_screenings, rating; Watch = broadcasts, Play = sports.
 *
 * `select(defined(is_verified) => …)` plus contact/contactInfo coalesce so
 * live documents still populate. CMS fieldsets are not objects, so phone /
 * whatsapp / website also read top-level fields. Explicit `is_verified: false`
 * must not lose a legacy `isVerified: true`.
 */
export const GOLF_COURSE_PROJECTION = `
  golfCourse{
    courseName,
    holesTotal,
    parTotal,
    notes,
    tees[]{
      name,
      color,
      courseRating,
      slope,
      "slopeRating": coalesce(slopeRating, slope),
      par,
      totalMeters
    },
    holes[]{
      number,
      par,
      strokeIndex,
      distances[]{
        teeName,
        meters
      }
    }
  }
`;

export const VENUE_PROJECTION = `
  _id,
  name,
  "slug": slug.current,
  description,
  hero_image,
  gallery[]{
    alt,
    credit,
    asset->{
      _id,
      url
    }
  },
  "phone": coalesce(contact.phone, contactInfo.phone, phone),
  "whatsapp": coalesce(contact.whatsapp, contactInfo.whatsapp, whatsapp),
  "email": coalesce(contact.email, contactInfo.email, email),
  "website": coalesce(contact.website, contactInfo.website, website),
  "bookingUrl": coalesce(bookingUrl, contact.bookingUrl, contactInfo.bookingUrl),
  "has_generator_backup": coalesce(amenities.has_generator_backup, has_generator_backup),
  "has_big_screens": coalesce(amenities.has_big_screens, has_big_screens),
  "has_live_audio": coalesce(amenities.has_live_audio, has_live_audio),
  "has_craft_drafts": coalesce(amenities.has_craft_drafts, has_craft_drafts),
  "has_food_menu": coalesce(amenities.has_food_menu, has_food_menu),
  "has_outdoor_area": coalesce(amenities.has_outdoor_area, has_outdoor_area),
  "has_parking": coalesce(amenities.has_parking, has_parking),
  "is_verified": select(defined(is_verified) => is_verified, isVerified),
  claim_status,
  rating,
  latitude,
  longitude,
  upcoming_screenings[]{
    title,
    startsAt,
    setupTags
  },
  "address": {
    "street": address.street,
    "province": address.province,
    "postcode": address.postcode,
    "country": address.country,
    "suburb": address.suburb->title,
    "city": address.city->title
  },
  "sports": sports[]-> {
    _id,
    name,
    image,
    "slug": slug.current,
  },
  "broadcasts": broadcasts[]-> {
    _id,
    name,
    "slug": slug.current,
  },
  metadata{
    title,
    description,
    ogTitle,
    ogDescription
  },
  ${GOLF_COURSE_PROJECTION},
`;

/** Match a city or suburb slug on address refs or the venue location ref. */
export const VENUE_IN_LOCATION = `(
  address.suburb->slug.current == $location ||
  address.city->slug.current == $location ||
  location->slug.current == $location ||
  location->parent->slug.current == $location
)`;

/** Slugs to send to GROQ so soccer/football documents both match. */
export function sportSlugVariants(slug: string | null | undefined): string[] {
  if (!slug) return [];
  if (slug === "soccer" || slug === "football") return ["soccer", "football"];
  if (slug === "padel" || slug === "paddle") return ["padel", "paddle"];
  if (slug === "karting" || slug === "go-karting" || slug === "gokart") {
    return ["karting", "go-karting"];
  }
  // Series aliases → parent broadcast sports used on venue documents.
  if (slug === "f1" || slug === "formula-1" || slug === "formula 1") {
    return ["motorsport", "f1", "formula-1"];
  }
  if (slug === "f2" || slug === "formula-2" || slug === "formula 2") {
    return ["motorsport", "f2", "formula-2"];
  }
  if (slug === "motogp" || slug === "moto-gp") {
    return ["motorsport", "motogp", "moto-gp"];
  }
  if (slug === "premier-league") return ["soccer", "premier-league"];
  if (slug === "six-nations") return ["rugby", "six-nations"];
  // Social play sports (directory SEO hubs).
  if (slug === "pool" || slug === "billiards" || slug === "snooker") {
    return ["pool", "billiards", "snooker"];
  }
  if (
    slug === "bowling" ||
    slug === "ten-pin" ||
    slug === "tenpin" ||
    slug === "hyper-bowling"
  ) {
    return ["bowling", "ten-pin", "hyper-bowling"];
  }
  if (
    slug === "indoor-golf" ||
    slug === "golf-sim" ||
    slug === "golf-simulator"
  ) {
    return ["indoor-golf", "golf-sim", "golf-simulator"];
  }
  if (
    slug === "driving-range" ||
    slug === "drivingrange" ||
    slug === "practice-range"
  ) {
    return ["driving-range", "practice-range"];
  }
  if (slug === "sim-racing" || slug === "simracing" || slug === "racing-sim") {
    return ["sim-racing", "simracing", "racing-sim"];
  }
  if (
    slug === "darts" ||
    slug === "dart" ||
    slug === "autodarts" ||
    slug === "ar-darts"
  ) {
    return ["darts", "autodarts", "ar-darts"];
  }
  return [slug];
}

function asPortableText(value: unknown): TypedObject[] {
  if (Array.isArray(value)) {
    return value.filter(
      (block): block is TypedObject =>
        Boolean(block) && typeof block === "object",
    );
  }
  return [];
}

export function mapVenueRow(row: VenueRow): VenueDetail | null {
  if (!row.slug) return null;

  return {
    _id: row._id,
    name: cmsPlainString(row.name) ?? "",
    slug: row.slug,
    description: asPortableText(row.description),
    hero_image: row.hero_image ?? null,
    gallery: mapVenueGallery(row.gallery),
    address: row.address ?? {
      street: "",
      suburb: "",
      city: "",
      province: "",
      postcode: "",
      country: "",
    },
    sports: row.sports ?? [],
    broadcasts: row.broadcasts ?? [],
    has_generator_backup: row.has_generator_backup ?? null,
    has_big_screens: row.has_big_screens ?? null,
    has_live_audio: row.has_live_audio ?? null,
    has_craft_drafts: row.has_craft_drafts ?? null,
    has_food_menu: row.has_food_menu ?? null,
    has_outdoor_area: row.has_outdoor_area ?? null,
    has_parking: row.has_parking ?? null,
    is_verified: row.is_verified ?? false,
    claim_status: row.claim_status ?? null,
    rating: row.rating ?? null,
    latitude: row.latitude ?? null,
    longitude: row.longitude ?? null,
    phone: row.phone?.trim() || null,
    whatsapp: row.whatsapp?.trim() || null,
    email: row.email?.trim() || null,
    website: row.website ?? null,
    bookingUrl: row.bookingUrl?.trim() || null,
    upcoming_screenings: (row.upcoming_screenings ?? []).filter(
      (s) => s?.title && s?.startsAt,
    ),
    golfCourse: mapGolfCourse(row.golfCourse),
    metadata: mapVenueMetadata(row.metadata),
  };
}

function cmsPlainString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = decodeHtmlEntities(value.trim());
  return text || null;
}

function metaString(value: unknown): string | null {
  return cmsPlainString(value);
}

function mapVenueMetadata(
  value: VenueRow["metadata"],
): Venue["metadata"] {
  if (!value) return null;
  const metadata = {
    title: metaString(value.title),
    description: metaString(value.description),
    ogTitle: metaString(value.ogTitle),
    ogDescription: metaString(value.ogDescription),
  };
  if (
    !metadata.title &&
    !metadata.description &&
    !metadata.ogTitle &&
    !metadata.ogDescription
  ) {
    return null;
  }
  return metadata;
}

export function mapGolfCourse(
  value: GolfCourseCms | null | undefined,
): GolfCourseCms | null {
  if (!value || typeof value !== "object") return null;
  return {
    courseName: value.courseName ?? null,
    holesTotal: value.holesTotal ?? null,
    parTotal: value.parTotal ?? null,
    notes: value.notes ?? null,
    tees: Array.isArray(value.tees)
      ? value.tees.map((tee) => ({
          ...tee,
          slopeRating: tee.slopeRating ?? tee.slope ?? null,
        }))
      : null,
    holes: Array.isArray(value.holes) ? value.holes : null,
  };
}

/** Same-origin card/hero fallback when CMS has no photo. Allowed by CSP `img-src 'self'`. */
export const VENUE_PLACEHOLDER_IMAGE = "/images/venue-placeholder.svg";

function hasImageAsset(
  source: SanityImageSource | null | undefined,
): source is SanityImageSource {
  if (!source || typeof source !== "object") return false;
  const asset = (source as { asset?: { _ref?: unknown; url?: unknown } }).asset;
  return typeof asset?._ref === "string" || typeof asset?.url === "string";
}

/**
 * Venue photo from `hero_image`, then the first Play sport image.
 * No heroImage/hero aliases and no Watch/broadcasts Unsplash heuristic.
 */
export function resolveVenueImage(
  venue: Pick<Venue, "hero_image"> & { sports?: Venue["sports"] | null },
): SanityImageSource | undefined {
  if (hasImageAsset(venue.hero_image)) return venue.hero_image;
  for (const sport of venue.sports ?? []) {
    if (sport && hasImageAsset(sport.image)) return sport.image;
  }
  return undefined;
}

/** True when the venue document itself has usable map coordinates. */
export function hasVenueCoordinates(
  venue: Pick<Venue, "latitude" | "longitude">,
): venue is Pick<Venue, "latitude" | "longitude"> & {
  latitude: number;
  longitude: number;
} {
  return (
    typeof venue.latitude === "number" &&
    typeof venue.longitude === "number" &&
    Number.isFinite(venue.latitude) &&
    Number.isFinite(venue.longitude)
  );
}
