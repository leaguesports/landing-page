import type { GuideHeading } from "@/lib/guides/presentation";
import { shouldShowGuideToc } from "@/lib/guides/presentation";

export function GuideToc({ headings }: { headings: GuideHeading[] }) {
  if (!shouldShowGuideToc(headings)) return null;

  return (
    <nav
      aria-label="On this page"
      className="mb-10 rounded-2xl border border-zinc-200 bg-white px-4 py-3.5 sm:px-5"
      data-guide-toc=""
    >
      <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
        On this page
      </p>
      <ul className="flex flex-wrap gap-2">
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              className="inline-flex rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:bg-zinc-100 hover:text-zinc-950"
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
