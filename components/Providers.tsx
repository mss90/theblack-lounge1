"use client";

import { useEffect, useState } from "react";
import { SmoothScroll } from "./SmoothScroll";
import { PageLoader } from "./PageLoader";
import { CustomCursor } from "./CustomCursor";
import { FilmGrain } from "./FilmGrain";

/**
 * Mounts client-side global concerns:
 *   - Lenis smooth scroll
 *   - Page-load wipe overlay
 *   - Custom desktop cursor
 *   - Film-grain texture overlay
 *
 * Children render INSIDE the smooth-scroll context so all section motion
 * stays in sync with the eased scroll position.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <>
      <PageLoader />
      <FilmGrain />
      {mounted && <CustomCursor />}
      <SmoothScroll>{children}</SmoothScroll>
    </>
  );
}
