import Link from "next/link";
import { Suspense } from "react";
import { Wordmark } from "@/components/Wordmark";
import { DesktopNavMenu } from "@/components/DesktopNavMenu";
import HeaderSessionControls from "@/components/HeaderSessionControls";
import { MobileNavMenu } from "@/components/MobileNavMenu";
import {
  NavbarSearch,
  NavbarSearchFallback,
} from "@/components/search/NavbarSearch";

export default function Navigation() {
  return (
    <header data-track-area="header" className="sticky top-0 z-50 w-full">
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
          <Suspense fallback={null}>
            <DesktopNavMenu />
          </Suspense>
          <div className="flex items-center gap-2 sm:gap-3">
            <Suspense fallback={<NavbarSearchFallback />}>
              <NavbarSearch />
            </Suspense>
            <HeaderSessionControls />
          </div>
        </div>
      </div>
    </header>
  );
}
