"use client";

import { Check } from "lucide-react";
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
    <div className="w-full max-w-[420px] rounded-3xl border border-zinc-200 bg-white p-7 shadow-[0_24px_60px_-30px_rgba(9,9,11,0.25)] sm:p-9">
      <h1 className="font-display kit text-4xl text-zinc-950 sm:text-5xl">
        Log in or sign up
      </h1>
      <p className="mt-2 text-[15px] leading-relaxed text-zinc-600">
        One tap with Google. No passwords to remember.
      </p>

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={!signInUrl || busy}
        className="mt-7 flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-zinc-300 bg-white px-5 text-[15px] font-semibold text-zinc-950 transition hover:border-zinc-950 hover:bg-zinc-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/25 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <GoogleMark className="h-5 w-5 shrink-0" />
        {busy ? "Redirecting…" : "Continue with Google"}
      </button>

      {!apiReady && (
        <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-center text-xs text-amber-900">
          Sign in isn&apos;t available right now. Please try again later.
        </p>
      )}

      <ul className="mt-8 space-y-3 border-t border-zinc-100 pt-6">
        {LOGIN_PERKS.map((perk) => (
          <li
            key={perk}
            className="flex items-center gap-3 text-sm text-zinc-700"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand)]">
              <Check
                className="h-3.5 w-3.5 text-zinc-950"
                strokeWidth={3}
                aria-hidden
              />
            </span>
            {perk}
          </li>
        ))}
      </ul>

      <p className="mt-7 text-xs leading-relaxed text-zinc-500">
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
    <div className="h-[460px] w-full max-w-[420px] animate-pulse rounded-3xl bg-white" />
  );
}

export default function LoginPage() {
  return (
    <div className="relative isolate flex min-h-[calc(100vh-4rem)] items-start justify-center overflow-hidden bg-zinc-50 px-4 py-12 sm:items-center sm:py-20">
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(61,255,138,0.28)_0%,rgba(61,255,138,0)_100%)]"
      />
      <Suspense fallback={<LoginFallback />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
