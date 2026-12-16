/**
 * Decode HTML character references that were saved as literal text in CMS
 * strings (e.g. `Cracker Zac&#x27;s` showing on screen). Runs up to three
 * passes so `&amp;#x27;` collapses to a plain apostrophe.
 */
const NAMED: Record<string, string> = {
  amp: "&",
  apos: "'",
  quot: '"',
  lt: "<",
  gt: ">",
};

function decodeHtmlEntitiesOnce(value: string): string {
  return value
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&([a-z]+);/gi, (match, name: string) => NAMED[name.toLowerCase()] ?? match);
}

export function decodeHtmlEntities(value: string): string {
  let text = value;
  for (let pass = 0; pass < 3 && text.includes("&"); pass += 1) {
    const next = decodeHtmlEntitiesOnce(text);
    if (next === text) break;
    text = next;
  }
  return text;
}