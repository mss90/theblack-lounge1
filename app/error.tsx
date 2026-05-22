"use client";

import { useEffect } from "react";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log to whatever error tracker is wired (Sentry, etc.). For now,
    // stdout — captured by Vercel logs.
    console.error("[route-error]", { message: error.message, digest: error.digest });
  }, [error]);

  return (
    <main
      id="content"
      className="flex min-h-[100svh] flex-col items-center justify-center bg-brand-black px-6 text-center"
      role="alert"
    >
      <span className="inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.32em] text-brand-off/55">
        <span className="h-1.5 w-1.5 bg-brand-red" />
        Something gave out
      </span>
      <h1 className="mt-8 display text-[clamp(3rem,9vw,7rem)] leading-[1] tracking-tightest text-brand-off">
        A blade slipped <span className="italic text-brand-off/85">somewhere.</span>
      </h1>
      <p className="mt-6 max-w-md text-base leading-relaxed text-brand-off/65">
        The page hit an unexpected error. The team has been notified. You can
        try again, or call the lounge directly.
      </p>
      {error.digest && (
        <p className="mt-3 text-[10px] uppercase tracking-[0.32em] text-brand-off/40">
          Reference · {error.digest}
        </p>
      )}
      <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 border border-brand-red bg-brand-red px-6 py-4 text-[11px] uppercase tracking-[0.32em] text-brand-off transition-colors hover:bg-brand-red-deep"
        >
          Try again
        </button>
        <a
          href="/"
          className="inline-flex items-center gap-2 border border-white/15 px-6 py-4 text-[11px] uppercase tracking-[0.32em] text-brand-off transition-colors hover:border-brand-red hover:text-brand-red"
        >
          Back to the lounge
        </a>
      </div>
    </main>
  );
}
