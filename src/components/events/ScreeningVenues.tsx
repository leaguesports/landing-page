"use client";

import { ReserveLink } from "@/components/specials/ReserveLink";
import { RESERVE_BUTTON_DARK } from "@/components/specials/reserve-styles";
import { SpecialOffer } from "@/components/specials/SpecialOffer";
import { FeaturedVenueCard } from "@/components/venues/FeaturedVenueCard";
import type { PageType } from "@/lib/analytics/track";
import {
  previewScreeningGroups,
  SCREENING_VENUE_PREVIEW,
  type ScreeningVenueCard,
  type ScreeningVenueGroup,
} from "@/lib/events/screening-venues";
import { useState } from "react";

export function ScreeningVenues({
  groups,
  pageType,
  sport,
  slug,
  preview = SCREENING_VENUE_PREVIEW,
}: {
  groups: readonly ScreeningVenueGroup<ScreeningVenueCard>[];
  pageType: PageType;
  sport?: string | null;
  slug?: string | null;
  preview?: number;
}) {
  const [open, setOpen] = useState(false);
  const collapsed = previewScreeningGroups(groups, preview);
  const visible = open ? groups : collapsed.groups;

  if (collapsed.total === 0) return null;

  return (
    <div data-screening-venues="" data-screening-total={collapsed.total}>
      <div className="space-y-8">
        {visible.map((group) => (
          <div key={group.area} data-screening-area={group.area}>
            <h3 className="font-display text-2xl tracking-wide text-zinc-950">{group.area}</h3>
            <ul className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {group.venues.map((venue) => (
                <li key={venue.slug} className="flex min-w-0">
                  <FeaturedVenueCard
                    venue={venue}
                    footer={
                      venue.offers.length > 0 || venue.reserveHref ? (
                        <div className="space-y-3 border-t border-white/10 pt-3">
                          {venue.offers.map((offer) => (
                            <SpecialOffer
                              key={offer.id}
                              embedded
                              title={offer.title}
                              offer={offer.offer}
                              imageUrl={offer.imageUrl}
                              imageAlt={offer.imageAlt}
                              href={offer.href}
                              pageType={pageType}
                              slug={slug}
                              sport={sport}
                              surface="dark"
                              venueName={venue.name}
                            />
                          ))}
                          {venue.reserveHref ? (
                            <ReserveLink
                              href={venue.reserveHref}
                              pageType={pageType}
                              slug={slug}
                              sport={sport}
                              venueName={venue.name}
                              className={RESERVE_BUTTON_DARK}
                            />
                          ) : null}
                        </div>
                      ) : undefined
                    }
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {!open && collapsed.hiddenCount > 0 ? (
        <button
          type="button"
          className="mt-4 inline-flex min-h-11 items-center rounded-full border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-950 hover:border-zinc-950"
          onClick={() => setOpen(true)}
        >
          Show {collapsed.hiddenCount} more {collapsed.hiddenCount === 1 ? "venue" : "venues"}
        </button>
      ) : null}
    </div>
  );
}
