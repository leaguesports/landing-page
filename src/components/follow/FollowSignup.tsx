"use client";

import { track } from "@/lib/analytics/track";
import {
  buildFollowPayload,
  FOLLOW_CREATE_PATH,
  type FollowKind,
} from "@/lib/follow/follow-intent";
import { useId, useState, type FormEvent } from "react";

/** Email form for following a sport or competition. Sits on the black follow band. */
export function FollowSignup({
  kind,
  slug,
  name,
}: {
  kind: FollowKind;
  slug: string;
  name: string;
}) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pageType = kind === "sport" ? "sport" : "series";

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const payload = buildFollowPayload({
      email,
      kind,
      slug,
      sourcePage: window.location.pathname,
    });
    if (!payload) {
      setError("Enter a valid email.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const res = await fetch(FOLLOW_CREATE_PATH, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        setError(
          res.status === 429
            ? "Too many tries. Give it a minute."
            : "Could not save that. Try again.",
        );
        return;
      }
      setDone(true);
      track("generate_lead", {
        page_type: pageType,
        cta_slot: "inline",
        sport: kind === "sport" ? slug : undefined,
        series: kind === "series" ? slug : undefined,
      });
    } catch {
      setError("Could not reach us. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <p
        role="status"
        className="rounded-2xl bg-white/10 px-5 py-4 font-black uppercase italic"
      >
        <span className="text-[#3dff8a]">✓</span> You&apos;re following {name}
      </p>
    );
  }

  return (
    <form
      onSubmit={(event) => void onSubmit(event)}
      className="flex w-full flex-col gap-2 lg:w-[26rem]"
    >
      <label htmlFor={id} className="sr-only">
        Email
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@email.com"
          className="min-h-12 min-w-0 flex-1 rounded-full bg-white px-5 font-semibold text-black outline-none placeholder:text-black/40 focus:ring-4 focus:ring-[#3dff8a]/50"
        />
        <button
          type="submit"
          disabled={pending}
          className="min-h-12 rounded-full bg-[#3dff8a] px-6 font-black text-[#0b0f0c] uppercase italic disabled:opacity-60"
        >
          {pending ? "Saving…" : "Follow"}
        </button>
      </div>
      {error ? (
        <p role="alert" className="text-sm font-semibold text-rose-300">
          {error}
        </p>
      ) : null}
    </form>
  );
}
