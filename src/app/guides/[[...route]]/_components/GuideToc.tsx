import type { GuideHeading } from "@/lib/guides/presentation";
import { shouldShowGuideToc } from "@/lib/guides/presentation";

/**
 * `chips` sits above the article on small screens. `rail` is the sticky
 * numbered contents list beside the article on large screens.
 */
export function GuideToc({
  headings,
  variant = "chips",
}: {
  headings: GuideHeading[];
  variant?: "chips" | "rail";
}) {
  if (!shouldShowGuideToc(headings)) return null;

  if (variant === "rail") {
    return (
      <nav aria-label="In this guide" data-guide-toc="rail">
        <p className="mb-4 text-xs font-black tracking-widest text-zinc-500 uppercase">
          In this guide
        </p>
        <ol className="space-y-1 border-l-2 border-[#e3e7e2]">
          {headings.map((heading, index) => (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                className="-ml-0.5 flex gap-3 border-l-2 border-transparent py-1.5 pl-4 text-sm font-bold text-zinc-600 transition-colors hover:border-[var(--color-brand)] hover:text-zinc-950"
              >
                <span className="font-display font-black text-zinc-400 italic tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{heading.text}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    );
  }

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
