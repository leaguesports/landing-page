import { defineField, defineType } from "../define.ts";

/**
 * Mirror of the `special` document in leaguesports/sanity-cms.
 * Studio owns the deployed schema. This copy is the local type the site queries.
 * Do not seed documents from here.
 */
export const specialType = defineType({
  name: "special",
  title: "Venue special",
  type: "document",
  fields: [
    defineField({
      name: "venue",
      title: "Venue",
      type: "reference",
      to: [{ type: "venue" }],
      validation: (rule: { required: () => unknown }) => rule.required(),
    }),
    defineField({
      name: "event",
      title: "Event",
      type: "reference",
      to: [{ type: "event" }],
      description:
        "Optional. Set it to show the special only on that event. Leave it empty to show the special for any screening at the venue during its dates.",
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "string",
    }),
    defineField({
      name: "offer",
      title: "Offer",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "startsAt",
      title: "Starts",
      type: "datetime",
    }),
    defineField({
      name: "endsAt",
      title: "Ends",
      type: "datetime",
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
        }),
      ],
    }),
    defineField({
      name: "bookingUrl",
      title: "Booking URL",
      type: "url",
    }),
    defineField({
      name: "whatsappNumber",
      title: "WhatsApp number",
      type: "string",
      description: "E.164, for example +27821234567. Used only when booking URL is empty.",
    }),
  ],
});

export function specialSchemaFieldNames(): string[] {
  return specialType.fields.map((field) => field.name);
}

/** Frontend shape of a `special` document after the GROQ projection. */
export type VenueSpecial = {
  id: string;
  title: string;
  offer: string;
  startsAt: string;
  endsAt: string;
  bookingUrl: string | null;
  whatsappNumber: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  venueSlug: string;
  venueName: string;
  /** CMS `event.slug.current`. Null when the special is venue-wide. */
  eventSlug: string | null;
  eventTitle: string | null;
  eventStartsAt: string | null;
};
