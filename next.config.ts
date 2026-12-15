import type { NextConfig } from "next";
import { getApiProxyRewrites } from "./src/lib/api-origin";
import { getSecurityHeaders } from "./src/lib/security-headers";
import {
  HUB_PLAY_DEEP_LINK_REDIRECTS,
  HIDDEN_FEATURE_REDIRECTS,
  REMOVED_SPORT_REDIRECTS,
  SITEMAP_REDIRECTS,
} from "./src/lib/sports/hub-redirects";

const nextConfig: NextConfig = {
  reactCompiler: true,
  devIndicators: false,
  transpilePackages: ["three"],
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "3002",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.motorsport-magazin.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.sportschau.de",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "img.redbull.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "media.formula1.com",
        pathname: "/**",
      },
    ],
  },
  async headers() {
    const securityHeaders = getSecurityHeaders();
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/events/las-vegas-grand-prix-2026-11-21",
        destination: "/fixtures/las-vegas-grand-prix-2026-11-22",
        statusCode: 301,
      },
      {
        source: "/events/s-o-paulo-grand-prix-2026-11-08",
        destination: "/fixtures/sao-paulo-grand-prix-2026-11-08",
        statusCode: 301,
      },
      ...HUB_PLAY_DEEP_LINK_REDIRECTS.map((row) => ({
        source: row.source,
        destination: row.destination,
        statusCode: 301,
      })),
      ...REMOVED_SPORT_REDIRECTS.map((row) => ({
        source: row.source,
        destination: row.destination,
        statusCode: 301,
      })),
      ...HIDDEN_FEATURE_REDIRECTS.map((row) => ({
        source: row.source,
        destination: row.destination,
        statusCode: 301,
      })),
      ...SITEMAP_REDIRECTS.map((row) => ({
        source: row.source,
        destination: row.destination,
        statusCode: 301,
      })),
    ];
  },
  async rewrites() {
    // Browser calls `/api/*` on leaguesports.co.za; Vercel reverse-proxies
    // to Railway so OAuth Set-Cookie is first-party. Local Next routes
    // (`/api/realtime*`, `/api/venues/claim`, `/api/venues/search`,
    // fixture feed/live, `/api/f1-replay*`) are excluded and win via the
    // App Router filesystem. Explicit sources plus a catch-all proxy the
    // rest to Railway.
    // No rewrites when the Railway origin is unset (Preview / local without env).
    return {
      beforeFiles: [
        // `generateSitemaps` serves `/sitemap/{id}.xml` and 404s `/sitemap.xml`.
        // Keep the conventional URL as an alias of the sitemap index.
        { source: "/sitemap.xml", destination: "/sitemap-index.xml" },
      ],
      afterFiles: getApiProxyRewrites(),
    };
  },
};

export default nextConfig;
