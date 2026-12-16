"use client";

/**
 * Capture every anchor click for GA4 usage analytics (`link_click`).
 * Mount once in app chrome. Conversion CTAs still fire `cta_click` separately.
 */

import {
  anchorFromEventTarget,
  buildLinkClickParams,
  shouldTrackAnchorClick,
} from "@/lib/analytics/link-click";
import { track } from "@/lib/analytics/track";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function LinkClickTracker() {
  const pathname = usePathname() ?? "/";

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!shouldTrackAnchorClick(event)) return;
      const anchor = anchorFromEventTarget(event.target);
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href) return;

      const params = buildLinkClickParams({
        href,
        origin: window.location.origin,
        fromPath: pathname || window.location.pathname,
        areaTarget: anchor,
        ctaId: anchor.getAttribute("data-cta-id"),
      });
      if (!params) return;

      track("link_click", {
        link_kind: params.link_kind,
        link_area: params.link_area,
        ...(params.from_path ? { from_path: params.from_path } : {}),
        ...(params.to_path ? { to_path: params.to_path } : {}),
        ...(params.external_host ? { external_host: params.external_host } : {}),
        ...(params.cta_id ? { cta_id: params.cta_id } : {}),
        ...(params.same_path !== undefined ? { same_path: params.same_path } : {}),
      });
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [pathname]);

  return null;
}
