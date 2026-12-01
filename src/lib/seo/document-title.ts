/**
 * Root layout appends " | LeagueSports" via the title template.
 * Skip that suffix when the SEO title already names the brand.
 */
const BRAND = /league\s*sports/i;

export function titleContainsBrand(title: string): boolean {
  return BRAND.test(title);
}

/** Metadata `title`. `{ absolute }` opts out of the root template. */
export function metadataTitle(title: string): string | { absolute: string } {
  const clean = title.replace(/\s+/g, " ").trim();
  if (titleContainsBrand(clean)) return { absolute: clean };
  return clean;
}

/**
 * Guide H1. The nav already shows the brand, so a CMS title that ends
 * with "| LeagueSports" must not repeat it in the heading.
 */
export function guideDisplayTitle(title: string): string {
  const stripped = title
    .replace(/\s*[|–—]\s*league\s*sports\b/gi, "")
    .replace(/\bleague\s*sports\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/[\s|–—-]+$/g, "")
    .trim();
  return stripped || title.trim();
}
