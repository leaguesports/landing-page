import type { GuideHeading } from "@/lib/guides/presentation";
import { shouldShowGuideToc } from "@/lib/guides/presentation";

export function GuideToc({ headings }: { headings: GuideHeading[] }) {
  if (!shouldShowGuideToc(headings)) return null;

  return (
    <nav aria-label="On this page" className="mb-10" data-guide-toc="">
      <p className="mb-3 text-xs font-black tracking-widest text-zinc-500 uppercase">
        On this page
      </p>
      <ul className="flex flex-wrap gap-2">
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              className="inline-flex rounded-full bg-[#f3f5f2] px-3.5 py-1.5 text-sm font-bold text-zinc-800 transition-colors hover:bg-[var(--color-brand)] hover:text-[#0b0f0c]"
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
