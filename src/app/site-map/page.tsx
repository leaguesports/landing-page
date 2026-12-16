import { sitemapSections, SITEMAP_PAGE_LINK } from "@/lib/seo/sitelinks";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { KitBackdrop } from "@/components/decor/KitBackdrop";

export const metadata: Metadata = {
  title: SITEMAP_PAGE_LINK.title,
  description: SITEMAP_PAGE_LINK.description,
  alternates: { canonical: SITEMAP_PAGE_LINK.href },
};

export default function SiteMapPage() {
  const sections = sitemapSections();

  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <section className="relative overflow-hidden border-b border-zinc-100 bg-white px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <KitBackdrop />
        <div className="relative mx-auto max-w-6xl">
          <p className="kit-pill mb-4">
            Everything on League Sports
          </p>
          <h1 className="font-display kit text-5xl sm:text-7xl">Site map</h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
            {SITEMAP_PAGE_LINK.description}
          </p>
        </div>
      </section>

      <div className="px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-12">
          {sections.map((section) => (
            <section
              key={section.heading}
              aria-labelledby={`sitemap-${section.heading}`}
            >
              <h2
                id={`sitemap-${section.heading}`}
                className="font-display text-2xl text-zinc-950 sm:text-3xl"
              >
                {section.heading}
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-zinc-950 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950"
                    >
                      <span className="flex items-center justify-between gap-3 text-base font-semibold text-zinc-950">
                        {link.title}
                        <ArrowRight
                          aria-hidden
                          className="h-4 w-4 shrink-0 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-zinc-950"
                        />
                      </span>
                      <span className="mt-1.5 block text-sm leading-relaxed text-zinc-600">
                        {link.description}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
