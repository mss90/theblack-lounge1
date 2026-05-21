"use client";

/**
 * Fixed-position SVG-noise film grain overlay.
 * Renders only on dark sections by virtue of `mix-blend-mode: overlay`
 * configured in globals.css.
 */
export function FilmGrain() {
  return <div className="film-grain" aria-hidden />;
}
