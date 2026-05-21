/**
 * Brand theme tokens.
 *
 * The accent red is the single source of truth for the brand signature color.
 * Update `colors.red` here and the entire site updates (Tailwind config,
 * CSS variables, SVG fills, JS-driven motion accents).
 *
 * If the owner provides their exact logo red, replace `red` and `redDeep`
 * with the eyedropper values from `public/assets/brand/logo.svg`.
 */
export const theme = {
  colors: {
    /** Primary brand accent — used for CTAs, hairlines, numerals, active states.
     *  Sampled from the "THE" red rectangle in the official logo. */
    red: "#E5202A",
    /** Slightly darker red for hover / pressed states & deep shadows. */
    redDeep: "#B0181F",
    /** Deep base black for backgrounds. */
    black: "#0A0A0A",
    /** A softer black for cards / layered surfaces. */
    ink: "#111111",
    /** Crisp off-white for body copy on dark. */
    offWhite: "#F5F1EA",
    /** Muted ash for secondary copy. */
    ash: "#8A8A8A",
    /** Hairline border color (very subtle). */
    line: "rgba(245, 241, 234, 0.08)",
  },
  motion: {
    /** Signature ease — used everywhere for consistency. */
    ease: [0.22, 1, 0.36, 1] as const,
    /** Snappy ease for micro-interactions. */
    easeSnap: [0.4, 0, 0.2, 1] as const,
  },
} as const;

export type BrandTheme = typeof theme;
