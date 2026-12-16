import { Confetti, Dots, IconPattern } from "@/components/decor/SportPatterns";

/**
 * Light sporty texture for page headers: tilted sports icons fading in from
 * the left, a few scattered shapes and a dot grid. Parent needs
 * `relative overflow-hidden`; content above it needs `relative`.
 */
export function KitBackdrop({ dark = false, seed = 3 }: { dark?: boolean; seed?: number }) {
  const ink = dark ? "#ffffff" : "#0b0f0c";
  return (
    <>
      <IconPattern
        color={ink}
        opacity={dark ? 0.07 : 0.05}
        className="[mask-image:linear-gradient(90deg,black,transparent_60%)]"
      />
      <Confetti
        colors={["#3dff8a", "#ff4d2e", ink]}
        count={9}
        seed={seed}
        className="opacity-60 [mask-image:linear-gradient(90deg,transparent_45%,black_100%)]"
      />
      <Dots color="#3dff8a" className="top-8 right-6 hidden h-24 w-44 opacity-70 sm:block" />
    </>
  );
}
