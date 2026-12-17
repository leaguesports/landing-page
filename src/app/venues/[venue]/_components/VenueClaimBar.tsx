import { Confetti, IconPattern } from "@/components/decor/SportPatterns";
import { kitType } from "@/components/follow/FollowKit";
import Link from "next/link";

export function VenueClaimBar({
  venueName,
  venueSlug,
}: {
  venueName: string;
  venueSlug: string;
}) {
  return (
    <section
      aria-label="Claim this venue"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-[2rem] bg-[#0b0f0c] px-8 py-12 text-white sm:px-14">
        <span className="absolute inset-y-0 right-0 w-1/2 translate-x-16 -skew-x-12 overflow-hidden bg-[var(--color-brand)] opacity-90">
          <IconPattern color="#0b0f0c" opacity={0.14} size={26} gap={60} />
        </span>
        <Confetti
          colors={["#3dff8a", "#ff4d2e"]}
          count={8}
          seed={11}
          className="opacity-70 [mask-image:linear-gradient(90deg,black,transparent_50%)]"
        />
        <div className="relative max-w-lg">
          <h2 className={`${kitType} text-5xl leading-[0.85] sm:text-6xl`}>
            Run this
            <br />
            venue?
          </h2>
          <p className="mt-3 font-semibold opacity-80">
            Claim {venueName} for free to update match schedules and take direct
            bookings.
          </p>
          <Link
            href={`/claim?venue=${encodeURIComponent(venueSlug)}`}
            className="mt-6 inline-flex min-h-12 items-center rounded-full bg-[var(--color-brand)] px-7 text-[#0b0f0c]"
          >
            <span className="font-black uppercase italic">
              Claim this profile →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
