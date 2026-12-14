import Link from "next/link";
import { Suspense } from "react";
import { ChevronDown } from "lucide-react";
import { Wordmark } from "@/components/Wordmark";
import HeaderSessionControls from "@/components/HeaderSessionControls";
import {
  NavbarSearch,
  NavbarSearchFallback,
} from "@/components/search/NavbarSearch";
import { NAV_CITIES, PRIMARY_NAV } from "@/lib/navigation/primary-nav";

const NAV_LINK_CLASS =
  "inline-flex min-h-10 items-center rounded-full px-3 text-[15px] font-medium text-zinc-300 transition-colors hover:bg-white/8 hover:text-white";

function CitiesMenu() {
  return (
    <details className="group relative">
      <summary
        className={`${NAV_LINK_CLASS} cursor-pointer list-none gap-1 [&::-webkit-details-marker]:hidden`}
      >
        Cities
        <ChevronDown
          className="h-4 w-4 transition-transform group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <div className="absolute top-[calc(100%+0.5rem)] left-0 z-[60] w-[22rem] rounded-2xl bg-white p-5 text-zinc-950 shadow-[0_18px_48px_rgba(8,11,9,0.35)]">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.06em] text-zinc-500 uppercase">
              Watch in
            </p>
            <ul className="mt-3 space-y-2">
              {NAV_CITIES.map((city) => (
                <li key={city.slug}>
                  <Link
                    href={city.watchHref}
                    className="text-[15px] font-semibold text-zinc-950 hover:text-emerald-800"
                  >
                    {city.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-[0.06em] text-zinc-500 uppercase">
              Play in
            </p>
            <ul className="mt-3 space-y-2">
              {NAV_CITIES.map((city) => (
                <li key={city.slug}>
                  <Link
                    href={city.playHref}
                    className="text-[15px] text-zinc-800 hover:text-emerald-800"
                  >
                    {city.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </details>
  );
}

export default function Navigation() {
  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="border-b border-white/8 bg-[#0c0f0c]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label="LeagueSports home"
            className="inline-flex shrink-0 items-center text-lg text-white sm:text-[22px]"
          >
            <Wordmark />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {PRIMARY_NAV.map((item) =>
              item.id === "cities" ? (
                <CitiesMenu key={item.id} />
              ) : (
                <Link key={item.id} href={item.href} className={NAV_LINK_CLASS}>
                  {item.label}
                </Link>
              ),
            )}
          </nav>
          <div className="min-w-0 flex-1 lg:max-w-sm xl:max-w-md">
            <Suspense fallback={<NavbarSearchFallback />}>
              <NavbarSearch />
            </Suspense>
          </div>
          <HeaderSessionControls />
        </div>
      </div>
    </header>
  );
}
