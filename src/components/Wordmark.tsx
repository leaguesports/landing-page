type WordmarkProps = {
  className?: string;
  /** Dot colour. The green header uses black so the dot does not vanish. */
  dot?: "brand" | "white" | "black";
};

/**
 * "Kickoff dot" wordmark: lowercase name with a green dot like a ball on the spot.
 * Inherits text colour and size from its parent; the dot scales with the font.
 */
export function Wordmark({ className = "", dot = "brand" }: WordmarkProps) {
  return (
    <span
      className={`inline-flex items-baseline font-display font-extrabold tracking-[-0.035em] ${className}`}
    >
      leaguesports
      <span
        aria-hidden
        className={`ml-[0.08em] inline-block size-[0.3em] shrink-0 rounded-full ${dot === "white" ? "bg-white" : dot === "black" ? "bg-zinc-950" : "bg-[var(--color-brand)]"}`}
      />
    </span>
  );
}
