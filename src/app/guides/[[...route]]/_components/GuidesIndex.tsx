import type { Guide } from "../actions";
import { GuideCard } from "./GuideCard";
import { KitBackdrop } from "@/components/decor/KitBackdrop";

export function GuidesIndex({ guides }: { guides: Guide[] }) {
  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <section className="relative overflow-hidden border-b border-zinc-100">
        <KitBackdrop />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <p className="kit-pill mb-4">
            Editorial
          </p>
          <h1 className="font-display kit text-5xl text-zinc-950 sm:text-6xl lg:text-7xl">
            Guides
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
            Local tips for fans and players across South Africa.
          </p>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {guides.length === 0 ? (
            <div className="rounded-3xl border border-zinc-200 bg-white px-6 py-16 text-center sm:px-8">
              <p className="text-base text-zinc-600">
                No guides published yet. Check back soon.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
              {guides.map((guide) => (
                <GuideCard key={guide._id} guide={guide} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
