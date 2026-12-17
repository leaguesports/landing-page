import type { PortableTextComponents } from "@portabletext/react";
import {
  resolveGuideLinkHref,
  unknownPortableTextMark,
  unknownPortableTextType,
} from "@/lib/guides/portableText";
import { type GuideIntent } from "@/lib/guides/presentation";
import {
  safeSanityImageUrl,
  sanityHotspotObjectPosition,
  sanityImageAssetId,
} from "@/lib/sanity-image";
import Image from "next/image";
import Link from "next/link";

const LINK_CLASS_NAME =
  "font-semibold text-emerald-700 underline decoration-emerald-700/35 underline-offset-[3px] transition-colors hover:text-emerald-900";

export function createGuidePortableTextComponents(options: {
  intent: GuideIntent;
  headingIds?: ReadonlyMap<string, string>;
  skipImageAssetId?: string | null;
}): PortableTextComponents {
  const headingIds = options.headingIds ?? new Map<string, string>();
  const skipId = options.skipImageAssetId ?? null;

  return {
    types: {
      image: ({ value }) => {
        if (skipId && sanityImageAssetId(value) === skipId) return null;
        const src = safeSanityImageUrl(value, { width: 1200, height: 750 });
        if (!src) return null;
        const alt =
          value && typeof value === "object" && "alt" in value
            ? String((value as { alt?: string }).alt ?? "")
            : "";
        const objectPosition = sanityHotspotObjectPosition(value);
        return (
          <figure className="my-10" data-guide-mid-image="">
            <Image
              src={src}
              alt={alt}
              width={1200}
              height={750}
              className="h-auto w-full rounded-3xl border border-zinc-200 object-cover"
              style={objectPosition ? { objectPosition } : undefined}
            />
          </figure>
        );
      },
    },
    block: {
      h1: ({ children }) => (
        // The hero already shows the title; keep the body copy as a hidden
        // marker so the next paragraph can be styled as the lede.
        <p className="hidden" data-guide-kicker="">
          {children}
        </p>
      ),
      normal: ({ children }) => (
        <p className="mb-5 text-balance text-zinc-700 text-base sm:text-lg leading-[1.75] font-medium last:mb-0">
          {children}
        </p>
      ),
      h2: ({ children, value }) => {
        const key =
          value && typeof value === "object" && "_key" in value
            ? String((value as { _key?: string })._key ?? "")
            : "";
        const id = headingIds.get(key);
        return (
          <h2
            id={id}
            className="mt-14 mb-5 scroll-mt-28 font-display text-3xl leading-[0.9] font-black tracking-[-0.03em] text-zinc-950 uppercase italic first:mt-0 sm:mt-16 sm:text-5xl"
          >
            {children}
          </h2>
        );
      },
      h3: ({ children, value }) => {
        const key =
          value && typeof value === "object" && "_key" in value
            ? String((value as { _key?: string })._key ?? "")
            : "";
        const id = headingIds.get(key);
        return (
          <h3
            id={id}
            className="mt-12 mb-4 scroll-mt-28 font-display text-2xl leading-[0.95] font-black tracking-[-0.03em] text-zinc-950 uppercase italic first:mt-0 sm:text-3xl"
          >
            {children}
          </h3>
        );
      },
      blockquote: ({ children }) => (
        <blockquote className="my-6 rounded-3xl border border-zinc-200 border-l-[3px] border-l-[var(--color-brand)] bg-white py-4 pl-5 pr-5 text-base italic leading-relaxed text-zinc-600 sm:text-lg">
          {children}
        </blockquote>
      ),
    },
    list: {
      bullet: ({ children }) => (
        <ul className="my-6 space-y-4 sm:my-8">{children}</ul>
      ),
      number: ({ children }) => (
        <ol className="my-6 list-decimal space-y-3 pl-5 text-zinc-700 marker:font-semibold marker:text-[var(--color-brand)] sm:my-8 sm:pl-6">
          {children}
        </ol>
      ),
    },
    listItem: {
      bullet: ({ children }) => (
        <li className="flex gap-3.5 text-zinc-700 text-base sm:text-lg leading-[1.65] font-medium">
          <span
            className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-brand)]"
            aria-hidden
          />
          <span className="min-w-0 flex-1 [&_strong]:text-zinc-950">
            {children}
          </span>
        </li>
      ),
      number: ({ children }) => (
        <li className="text-zinc-700 text-base sm:text-lg leading-relaxed font-medium [&_strong]:text-zinc-950">
          {children}
        </li>
      ),
    },
    marks: {
      strong: ({ children }) => (
        <strong className="font-bold text-zinc-950">{children}</strong>
      ),
      em: ({ children }) => (
        <em className="italic text-zinc-800">{children}</em>
      ),
      link: ({ children, value }) => {
        const href =
          value && typeof value === "object" && "href" in value
            ? (value as { href?: unknown }).href
            : undefined;
        const resolved = resolveGuideLinkHref(href);

        if (resolved.kind === "internal") {
          return (
            <Link href={resolved.href} className={LINK_CLASS_NAME}>
              {children}
            </Link>
          );
        }

        return (
          <a
            href={resolved.href}
            className={LINK_CLASS_NAME}
            {...(resolved.kind === "external"
              ? { rel: "noopener noreferrer", target: "_blank" }
              : {})}
          >
            {children}
          </a>
        );
      },
    },
    unknownType: unknownPortableTextType,
    unknownMark: unknownPortableTextMark,
    unknownBlockStyle: ({ children }) => (
      <p className="mb-5 text-balance text-zinc-700 text-base sm:text-lg leading-[1.75] font-medium last:mb-0">
        {children}
      </p>
    ),
    unknownList: ({ children }) => (
      <ul className="my-6 space-y-4 sm:my-8">{children}</ul>
    ),
    unknownListItem: ({ children }) => (
      <li className="text-zinc-700 text-base sm:text-lg leading-relaxed font-medium">
        {children}
      </li>
    ),
  } satisfies PortableTextComponents;
}

export const guidePortableTextComponents = createGuidePortableTextComponents({
  intent: "play",
});
