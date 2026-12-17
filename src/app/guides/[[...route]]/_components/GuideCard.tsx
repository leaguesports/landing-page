import { guideHref, isGuideSlug } from "@/lib/guides/slugs";
import { guideDisplayTitle } from "@/lib/seo/document-title";
import { safeSanityImageUrl } from "@/lib/sanity-image";
import Image from "next/image";
import Link from "next/link";
import type { Guide } from "../actions";

export function GuideCard({ guide }: { guide: Guide }) {
  if (!isGuideSlug(guide.slug)) return null;

  const imageUrl = safeSanityImageUrl(guide.mainImage);

  return (
    <Link
      href={guideHref(guide.slug)}
      className="group flex flex-col overflow-hidden rounded-3xl bg-[#f3f5f2] transition-transform hover:-translate-y-1"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-zinc-800">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt=""
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          />
        ) : (
          <div className="h-full w-full bg-zinc-800" />
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h2 className="font-display text-xl leading-[0.95] font-black tracking-[-0.02em] text-zinc-950 uppercase italic sm:text-2xl">
          {guideDisplayTitle(guide.title)}
        </h2>
        {guide.description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-600">
            {guide.description}
          </p>
        ) : null}
        <span className="mt-auto inline-flex self-start pt-4 text-sm font-black text-zinc-950 uppercase italic">
          <span className="rounded-full bg-[#0b0f0c] px-4 py-2 text-white transition-colors group-hover:bg-[var(--color-brand)] group-hover:text-[#0b0f0c]">
            Read guide →
          </span>
        </span>
      </div>
    </Link>
  );
}
