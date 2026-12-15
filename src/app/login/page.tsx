"use client";

import { Wordmark } from "@/components/Wordmark";
import { Check } from "lucide-react";
import Image from "next/image";
import { getGoogleSignInUrl } from "@/lib/api-client";
import { isApiConfigured } from "@/lib/api-origin";
import { stashAuthReturnTo } from "@/lib/auth-return-to";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

function readSafeReturnTo(raw: string | null): string | undefined {
  if (!raw?.trim()) return undefined;
  try {
    const absolute = new URL(
      raw.startsWith("http") ? raw : raw.startsWith("/") ? raw : `/${raw}`,
      window.location.origin,
    );
    if (absolute.origin !== window.location.origin) return undefined;
    if (absolute.username || absolute.password) return undefined;
    const relative = `${absolute.pathname}${absolute.search}${absolute.hash}`;
    if (!relative.startsWith("/") || relative.startsWith("//"))
      return undefined;
    if (relative === "/login" || relative.startsWith("/login?"))
      return undefined;
    return relative;
  } catch {
    return undefined;
  }
}

function GoogleMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function LoginForm() {
  const searchParams = useSearchParams();
  const [busy, setBusy] = useState(false);

  const returnTo = useMemo(
    () => readSafeReturnTo(searchParams.get("returnTo")),
    [searchParams],
  );

  const apiReady = isApiConfigured();
  const signInUrl = apiReady ? getGoogleSignInUrl(returnTo || "/") : "";

  useEffect(() => {
    stashAuthReturnTo(returnTo);
  }, [returnTo]);

  function handleGoogleLogin() {
    if (!signInUrl || busy) return;
    setBusy(true);
    stashAuthReturnTo(returnTo);
    window.location.href = signInUrl;
  }

  return (
    <div className="w-full max-w-sm">
      <Link
        href="/"
        aria-label="LeagueSports home"
        className="text-2xl text-zinc-950 lg:hidden"
      >
        <Wordmark />
      </Link>
      <h1 className="mt-8 font-display text-4xl text-zinc-950 lg:mt-0">
        Log in
      </h1>
      <p className="mt-2 text-base leading-relaxed text-zinc-600">
        Follow venues and fixtures and get a heads-up when your match is on
        nearby.
      </p>

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={!signInUrl || busy}
        className="mt-8 flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-zinc-300 bg-white px-4 text-[15px] font-semibold text-zinc-950 shadow-sm transition-colors hover:border-zinc-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <GoogleMark className="h-5 w-5 shrink-0" />
        {busy ? "Redirecting…" : "Continue with Google"}
      </button>

      {!apiReady && (
        <p className="mt-4 text-xs leading-relaxed text-zinc-500">
          Sign in is unavailable. Set{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-zinc-700">
            API_ORIGIN
          </code>{" "}
          or{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-zinc-700">
            NEXT_PUBLIC_API_URL
          </code>{" "}
          to the Railway API origin.
        </p>
      )}

      <p className="mt-6 text-xs leading-relaxed text-zinc-500">
        By continuing you agree to our{" "}
        <Link
          href="/terms"
          className="font-medium text-zinc-700 underline underline-offset-2 hover:text-zinc-950"
        >
          Terms
        </Link>{" "}
        and{" "}
        <Link
          href="/privacy"
          className="font-medium text-zinc-700 underline underline-offset-2 hover:text-zinc-950"
        >
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}

const LOGIN_PERKS = [
  "Know which bars are showing your match",
  "Save the venues you go to",
  "Get a heads-up before kick-off",
];

function LoginFallback() {
  return (
    <div className="h-72 w-full max-w-sm animate-pulse rounded-2xl bg-zinc-100" />
  );
}

export default function LoginPage() {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] bg-white lg:grid-cols-2">
      <aside className="relative isolate hidden overflow-hidden bg-[#0c0f0c] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Image
          src="/images/home-hero.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="-z-20 object-cover"
        />
        <span
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,12,9,0.45)_0%,rgba(8,12,9,0.85)_100%)]"
        />
        <Link
          href="/"
          aria-label="LeagueSports home"
          className="text-3xl text-white"
        >
          <Wordmark />
        </Link>
        <div>
          <p className="max-w-md font-display text-5xl leading-[1.05]">
            Your matchday, sorted.
          </p>
          <ul className="mt-8 space-y-3 text-lg text-zinc-200">
            {LOGIN_PERKS.map((perk) => (
              <li key={perk} className="flex items-center gap-3">
                <Check
                  className="h-5 w-5 shrink-0 text-[var(--color-brand)]"
                  aria-hidden
                />
                {perk}
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <div className="flex items-center justify-center px-6 py-14 sm:px-10">
        <Suspense fallback={<LoginFallback />}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
