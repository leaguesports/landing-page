/**
 * Classify anchor clicks for usage analytics (link_click).
 * Paths only — no link text, query tokens, or free-text labels.
 */

export const LINK_KINDS = [
  "internal",
  "external",
  "hash",
  "mailto",
  "tel",
] as const;
export type LinkKind = (typeof LINK_KINDS)[number];

export const LINK_AREAS = [
  "header",
  "footer",
  "main",
  "aside",
  "dialog",
  "unknown",
] as const;
export type LinkArea = (typeof LINK_AREAS)[number];

const SAFE_PATH = /^\/[a-z0-9/_-]{0,180}$/i;
const SAFE_CTA = /^[a-z0-9][a-z0-9_-]{0,63}$/i;

export function toSafePath(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/")) return undefined;
  const pathOnly = trimmed.split(/[?#]/, 1)[0] ?? "";
  const normalized = pathOnly.replace(/\/{2,}/g, "/").toLowerCase();
  if (!SAFE_PATH.test(normalized)) return undefined;
  return normalized === "" ? "/" : normalized;
}

export function toSafeCtaId(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const slug = value.trim().toLowerCase();
  return SAFE_CTA.test(slug) ? slug : undefined;
}

export function resolveLinkKind(
  href: string,
  origin: string,
): { kind: LinkKind; toPath?: string; externalHost?: string } {
  const raw = href.trim();
  if (!raw || raw === "#") return { kind: "hash" };
  if (raw.startsWith("#")) return { kind: "hash" };
  if (raw.startsWith("mailto:")) return { kind: "mailto" };
  if (raw.startsWith("tel:")) return { kind: "tel" };

  try {
    const url = new URL(raw, origin);
    if (url.protocol === "mailto:") return { kind: "mailto" };
    if (url.protocol === "tel:") return { kind: "tel" };
    if (url.origin === origin) {
      const hashOnly =
        (url.pathname === "/" || url.pathname === "") &&
        !url.search &&
        Boolean(url.hash);
      if (hashOnly && raw.startsWith("#")) return { kind: "hash" };
      return {
        kind: "internal",
        toPath: toSafePath(url.pathname),
      };
    }
    const host = url.hostname.toLowerCase().replace(/[^a-z0-9.-]/g, "");
    return {
      kind: "external",
      externalHost: host.slice(0, 64) || undefined,
    };
  } catch {
    return { kind: "internal", toPath: toSafePath(raw) };
  }
}

export function resolveLinkArea(target: Element | null): LinkArea {
  const node = target?.closest?.(
    "[data-track-area], header, footer, main, aside, dialog, [role='dialog']",
  );
  if (!node) return "unknown";
  const explicit = node.getAttribute("data-track-area")?.trim().toLowerCase();
  if (explicit && (LINK_AREAS as readonly string[]).includes(explicit)) {
    return explicit as LinkArea;
  }
  const tag = node.tagName.toLowerCase();
  if (tag === "header") return "header";
  if (tag === "footer") return "footer";
  if (tag === "main") return "main";
  if (tag === "aside") return "aside";
  if (tag === "dialog" || node.getAttribute("role") === "dialog") return "dialog";
  return "unknown";
}

export type LinkClickParams = {
  link_kind: LinkKind;
  link_area: LinkArea;
  from_path?: string;
  to_path?: string;
  external_host?: string;
  cta_id?: string;
  same_path?: boolean;
};

export function buildLinkClickParams(input: {
  href: string;
  origin: string;
  fromPath: string;
  areaTarget: Element | null;
  ctaId?: string | null;
}): LinkClickParams | null {
  const resolved = resolveLinkKind(input.href, input.origin);
  const fromPath = toSafePath(input.fromPath);
  const params: LinkClickParams = {
    link_kind: resolved.kind,
    link_area: resolveLinkArea(input.areaTarget),
    ...(fromPath ? { from_path: fromPath } : {}),
  };

  if (resolved.kind === "internal" && resolved.toPath) {
    params.to_path = resolved.toPath;
    params.same_path = fromPath === resolved.toPath;
  }
  if (resolved.kind === "external" && resolved.externalHost) {
    params.external_host = resolved.externalHost;
  }
  const cta = toSafeCtaId(input.ctaId);
  if (cta) params.cta_id = cta;
  return params;
}

/** Closest anchor with an href, ignoring non-primary clicks. */
export function anchorFromEventTarget(target: EventTarget | null): HTMLAnchorElement | null {
  if (!(target instanceof Element)) return null;
  const anchor = target.closest("a[href]");
  return anchor instanceof HTMLAnchorElement ? anchor : null;
}

export function shouldTrackAnchorClick(event: Pick<MouseEvent, "button" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey">): boolean {
  if (event.button !== 0) return false;
  // Still count modified clicks — they leave the tab but are real usage.
  return true;
}
