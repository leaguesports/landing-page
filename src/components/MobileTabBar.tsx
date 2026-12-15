"use client";

import {
  activeMobileTab,
  MOBILE_TABS,
  type MobileTab,
} from "@/lib/navigation/primary-nav";
import { BookOpen, CalendarDays, Target, Tv } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

function TabIcon({ id }: { id: MobileTab["id"] }) {
  const className = "h-[22px] w-[22px]";
  if (id === "watch") return <Tv className={className} aria-hidden />;
  if (id === "play") return <Target className={className} aria-hidden />;
  if (id === "events") return <CalendarDays className={className} aria-hidden />;
  return <BookOpen className={className} aria-hidden />;
}

/** Bottom tab bar on phones. Desktop uses the header nav instead. */
export function MobileTabBar() {
  const pathname = usePathname() ?? "";
  const search = useSearchParams()?.toString() ?? "";
  const active = activeMobileTab(pathname, search);

  return (
    <>
      {/* Spacer so the fixed bar never covers the end of the footer. */}
      <div
        aria-hidden
        className="h-[calc(3.5rem+env(safe-area-inset-bottom))] lg:hidden"
      />
      <nav
        aria-label="Sections"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#0c0f0c]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      >
        <ul className="grid grid-cols-4">
          {MOBILE_TABS.map((tab) => {
            const selected = tab.id === active;
            return (
              <li key={tab.id}>
                <Link
                  href={tab.href}
                  aria-current={selected ? "page" : undefined}
                  className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                    selected ? "text-white" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <TabIcon id={tab.id} />
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
