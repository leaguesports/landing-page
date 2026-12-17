/**
 * Instant feedback on soft navigation while the Watch RSC payload loads
 * (ISR miss / regeneration). Keeps the chrome; only the page body swaps.
 */
export default function WatchLoading() {
  return (
    <div
      className="min-h-screen bg-white text-zinc-950"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-12 max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">
          <div className="h-7 w-20 animate-pulse rounded-full bg-zinc-200" />
          <div className="h-4 w-28 animate-pulse rounded bg-zinc-100" />
        </div>
      </div>
      <div className="border-b border-zinc-100 px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-7xl space-y-4">
          <div className="h-6 w-40 animate-pulse rounded-full bg-zinc-100" />
          <div className="h-12 w-full max-w-xl animate-pulse rounded-lg bg-zinc-200 sm:h-16" />
          <div className="h-4 w-full max-w-md animate-pulse rounded bg-zinc-100" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-8 w-48 animate-pulse rounded bg-zinc-200" />
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-3xl bg-zinc-100"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
