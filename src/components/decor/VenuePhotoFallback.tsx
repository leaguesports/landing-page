import { IconPattern } from "@/components/decor/SportPatterns";

/** Shown when a venue has no photo: dark panel, faint sports icons and the venue's initials. */
export function VenuePhotoFallback({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .filter((word) => /^[A-Za-z0-9]/.test(word))
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  return (
    <span aria-hidden className="absolute inset-0 overflow-hidden bg-[#0b0f0c]">
      <IconPattern color="#ffffff" opacity={0.08} size={20} gap={44} />
      <span className="absolute inset-0 grid place-items-center">
        <span className="font-display kit text-4xl text-[var(--color-brand)] md:text-6xl">
          {initials || "LS"}
        </span>
      </span>
    </span>
  );
}
