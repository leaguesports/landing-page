import Link from "next/link";
import { Suspense } from "react";
import { Wordmark } from "@/components/Wordmark";
import HeaderSessionControls from "@/components/HeaderSessionControls";
import { MobileNavMenu } from "@/components/MobileNavMenu";
import {
  NavbarSearch,
  NavbarSearchFallback,
} from "@/components/search/NavbarSearch";
import { MobileSearchToggle } from "@/components/search/MobileSearchToggle";
import { PRIMARY_NAV } from "@/lib/navigation/primary-nav";

const NAV_LINK_CLASS =
  "inline-flex min-h-10 items-center rounded-full px-3 text-[15px] font-bold text-white transition-colors hover:bg-white/10";

export default function Navigation() {
  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="relative border-b border-white/10 bg-[#0b0f0c]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Suspense fallback={null}>
              <MobileNavMenu />
            </Suspense>
            <Link
              href="/"
              aria-label="LeagueSports home"
              className="inline-flex shrink-0 items-center text-xl text-white sm:text-[26px]"
            >
              <Wordmark className="!font-black" />
            </Link>
          </div>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {PRIMARY_NAV.map((item) => (
              <Link key={item.id} href={item.href} className={NAV_LINK_CLASS}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="hidden min-w-0 flex-1 sm:block lg:max-w-sm xl:max-w-md">
            <Suspense fallback={<NavbarSearchFallback />}>
              <NavbarSearch />
            </Suspense>
          </div>
          <div className="flex items-center gap-2 sm:contents">
            <MobileSearchToggle />
            <HeaderSessionControls />
          </div>
        </div>
      </div>
    </header>
  );
}
