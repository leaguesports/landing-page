import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description:
    "Why LeagueSports exists: from finding venues as a sports fan in Germany to building something for South Africa.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <section className="relative isolate overflow-hidden bg-[#0c0f0c] text-white">
        <Image
          src="/images/home-hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover"
        />
        <span
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,12,9,0.5)_0%,rgba(8,12,9,0.85)_100%)]"
        />
        <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-brand)]">
            Our story
          </p>
          <h1 className="font-display text-5xl leading-[1.05] text-white sm:text-7xl">
            Built by a fan,{" "}
            <span className="text-[var(--color-brand)]">for fans</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-zinc-200 sm:text-xl">
            LeagueSports started from a simple frustration I kept running into
            as someone who just wanted to watch and play sport in the right
            place, at the right time.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="space-y-12 text-base leading-relaxed text-zinc-700 sm:text-lg">
          <div>
            <h2 className="mb-3 font-display text-2xl text-zinc-950 sm:text-3xl">
              Germany
            </h2>
            <p>
              I built this platform while living in Germany as a sports fan. I
              love following games and getting out to play, but I found it
              genuinely hard to discover where to go: which pubs and venues show
              the matches I cared about, where I could book a court or pitch,
              and what was happening near me on any given weekend. Information
              was scattered across forums, club sites, and word of mouth.
            </p>
          </div>

          <div>
            <h2 className="mb-3 font-display text-2xl text-zinc-950 sm:text-3xl">
              The idea
            </h2>
            <p>
              I wanted one place that respects how fans actually behave: you
              care about the fixture, the vibe, and the venue, not hunting
              through ten different sources. That is the problem LeagueSports
              sets out to solve: making it easier to find where to watch or
              play, and to feel confident you are headed somewhere that fits
              what you are looking for.
            </p>
          </div>

          <div>
            <h2 className="mb-3 font-display text-2xl text-zinc-950 sm:text-3xl">
              South Africa
            </h2>
            <p>
              That experience made South Africa feel like a natural home for
              this product. Sport is woven into everyday life here, and the
              appetite to gather around a screen or get onto a field is huge,
              but the same fragmentation shows up: great venues and communities
              exist, yet they are not always easy to find when you are new to a
              city or trying something different. I believe a dedicated platform
              for venues, watching, and playing is an especially strong fit for
              this market, and I am building LeagueSports with that in mind.
            </p>
          </div>
        </div>

        <div className="mt-16 border-t border-zinc-200 pt-10">
          <h2 className="font-display text-3xl text-zinc-950">
            Start exploring
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-3">
            {ABOUT_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group flex h-full flex-col justify-between gap-6 rounded-2xl bg-[#0c0f0c] p-5 text-white transition-colors hover:bg-[#17201a]"
                >
                  <span className="font-display text-2xl">{item.title}</span>
                  <span className="inline-flex items-center gap-1 text-sm text-zinc-300 group-hover:text-[var(--color-brand)]">
                    {item.body}
                    <ChevronRight className="h-4 w-4" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

const ABOUT_LINKS = [
  { href: "/watch", title: "Watch", body: "Bars showing the game" },
  {
    href: "/venues?intent=play",
    title: "Play",
    body: "Courts, clubs and tracks",
  },
  { href: "/guides", title: "Guides", body: "Local tips by city" },
];
