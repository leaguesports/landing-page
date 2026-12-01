/**
 * Specials whose window overlaps [now, now + 7 days].
 * An unknown `special` type matches nothing, so the pages stay unchanged
 * until the sanity-cms schema is deployed and a document exists.
 */
export const SPECIALS_QUERY = `*[
  _type == "special" &&
  defined(venue) &&
  defined(startsAt) &&
  defined(endsAt) &&
  endsAt >= $now &&
  startsAt <= $until
] | order(startsAt asc) {
  "id": _id,
  title,
  offer,
  startsAt,
  endsAt,
  bookingUrl,
  whatsappNumber,
  image {
    alt,
    asset
  },
  "venueSlug": venue->slug.current,
  "venueName": venue->name,
  "eventSlug": event->slug.current,
  "eventTitle": event->title,
  "eventStartsAt": coalesce(event->startDateTime, event->startsAt, event->f1Details.dateTime)
}`;
