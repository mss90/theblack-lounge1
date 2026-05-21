"use client";

import { cx } from "@/lib/utils";

/**
 * Inline-React rendering of the official logo:
 *
 *   ┌────┐
 *   │THE │ BLACK
 *   └────┘ Barber Lounge & Spa
 *          — By Mohamad Taki —
 *
 * Renders with crisp text instead of an <img> so it stays sharp at every
 * size, can be animated word-by-word, and reads correctly to screen readers.
 *
 * Three variants:
 *   - `compact`  : horizontal lockup, no subtitle (nav)
 *   - `stacked`  : full lockup with subtitle + founder line (loader, footer)
 *   - `wordmark` : just THE + BLACK, oversized for hero moments
 */

type Variant = "compact" | "stacked" | "wordmark";
type Size = "sm" | "md" | "lg" | "xl";

const SIZE_BASE: Record<Size, number> = {
  sm: 18,
  md: 28,
  lg: 56,
  xl: 96,
};

export function Logo({
  variant = "compact",
  size = "md",
  showFounder = false,
  className,
  ariaLabel = "The Black Barber Lounge & Spa",
}: {
  variant?: Variant;
  size?: Size;
  showFounder?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  const base = SIZE_BASE[size];
  // Type ramps relative to BLACK height
  const theSize = base * 0.42; // "THE" inside the red box
  const blackSize = base; // "BLACK"
  const subSize = base * 0.27; // "Barber Lounge & Spa"
  const founderSize = base * 0.2; // "— By Mohamad Taki —"

  const Box = (
    <span
      aria-hidden
      className="inline-flex items-center justify-center bg-brand-red text-white font-black"
      style={{
        // Tight rectangle around the word "THE"
        padding: `${base * 0.05}px ${base * 0.16}px`,
        fontSize: theSize,
        lineHeight: 1,
        letterSpacing: "-0.02em",
        fontFamily: "'Arial Black', Impact, Helvetica, sans-serif",
      }}
    >
      THE
    </span>
  );

  const Black = (
    <span
      aria-hidden
      className="font-black text-brand-off"
      style={{
        fontSize: blackSize,
        lineHeight: 1,
        letterSpacing: "-0.04em",
        fontFamily: "'Arial Black', Impact, Helvetica, sans-serif",
      }}
    >
      BLACK
    </span>
  );

  const Subtitle = (
    <span
      aria-hidden
      className="block font-normal text-brand-off/90"
      style={{
        fontSize: subSize,
        lineHeight: 1.1,
        letterSpacing: "0.005em",
      }}
    >
      Barber Lounge &amp; Spa
    </span>
  );

  const Founder = (
    <span
      aria-hidden
      className="mt-1 flex items-center justify-center gap-2 text-brand-off/85"
      style={{
        fontSize: founderSize,
        letterSpacing: "0.18em",
        textTransform: "none",
      }}
    >
      <span
        className="inline-block bg-brand-off/80"
        style={{ width: founderSize * 1.3, height: 1.5 }}
      />
      <span>By Mohamad Taki</span>
      <span
        className="inline-block bg-brand-off/80"
        style={{ width: founderSize * 1.3, height: 1.5 }}
      />
    </span>
  );

  if (variant === "wordmark") {
    return (
      <span
        role="img"
        aria-label={ariaLabel}
        className={cx("inline-flex items-center gap-3", className)}
      >
        {Box}
        {Black}
      </span>
    );
  }

  if (variant === "compact") {
    return (
      <span
        role="img"
        aria-label={ariaLabel}
        className={cx("inline-flex items-center gap-2.5", className)}
      >
        {Box}
        <span className="inline-flex items-baseline gap-2">
          {Black}
        </span>
      </span>
    );
  }

  // stacked
  return (
    <span
      role="img"
      aria-label={ariaLabel}
      className={cx("inline-flex flex-col items-center text-center", className)}
    >
      <span className="inline-flex items-center gap-3">
        {Box}
        {Black}
      </span>
      <span className="mt-2 inline-block">{Subtitle}</span>
      {showFounder && Founder}
    </span>
  );
}
