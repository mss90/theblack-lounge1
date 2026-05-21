import type { Config } from "tailwindcss";
import { theme as brand } from "./lib/theme";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx,mdx}",
    "./components/**/*.{ts,tsx,mdx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand tokens. Update `lib/theme.ts` to change the red site-wide.
        brand: {
          red: brand.colors.red,
          "red-deep": brand.colors.redDeep,
          black: brand.colors.black,
          ink: brand.colors.ink,
          off: brand.colors.offWhite,
          ash: brand.colors.ash,
          line: brand.colors.line,
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Cormorant Garamond", "Playfair Display", "serif"],
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        tightest: "-0.045em",
        tighter: "-0.03em",
        eyebrow: "0.28em",
      },
      fontSize: {
        "9xl": ["clamp(4rem, 11vw, 10rem)", { lineHeight: "0.95" }],
        "10xl": ["clamp(5rem, 14vw, 14rem)", { lineHeight: "0.9" }],
      },
      transitionTimingFunction: {
        brand: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      animation: {
        "marquee": "marquee 40s linear infinite",
        "ken-burns": "kenBurns 18s ease-in-out infinite alternate",
        "loader-wipe": "loaderWipe 1.2s cubic-bezier(0.85, 0, 0.15, 1) 1s forwards",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        kenBurns: {
          "0%": { transform: "scale(1) translate(0, 0)" },
          "100%": { transform: "scale(1.08) translate(-1.5%, -1.5%)" },
        },
        loaderWipe: {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(-100%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
