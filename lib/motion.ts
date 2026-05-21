import { theme } from "./theme";

/**
 * Shared motion presets so animation feels consistent across the site.
 * All section reveals use these — don't introduce ad-hoc easings elsewhere.
 */

export const EASE = theme.motion.ease;
export const EASE_SNAP = theme.motion.easeSnap;

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 1.1, ease: EASE } },
};

export const stagger = (delay = 0.08) => ({
  hidden: {},
  visible: { transition: { staggerChildren: delay } },
});

export const lineReveal = {
  hidden: { y: "110%" },
  visible: { y: 0, transition: { duration: 1, ease: EASE } },
};

export const viewportOnce = { once: true, amount: 0.25 } as const;
