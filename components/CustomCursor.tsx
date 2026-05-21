"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { prefersReducedMotion } from "@/lib/utils";

/**
 * Custom desktop cursor.
 * - Default state: small red dot
 * - Over interactive elements ([data-cursor='hover'], a, button): expands to outlined circle
 * - Hidden on touch / mobile via CSS (parent does not apply `has-custom-cursor`)
 * - Disabled entirely when prefers-reduced-motion is set
 */
export function CustomCursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const springX = useSpring(x, { stiffness: 500, damping: 40, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 500, damping: 40, mass: 0.5 });
  const ringX = useSpring(x, { stiffness: 180, damping: 22, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 180, damping: 22, mass: 0.6 });

  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Skip on touch devices or reduced motion
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    if (isCoarse || prefersReducedMotion()) return;

    document.documentElement.classList.add("has-custom-cursor");

    const move = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };

    const over = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      const interactive = t.closest(
        "a, button, [role='button'], input, textarea, select, [data-cursor='hover']"
      );
      if (interactive) {
        ringRef.current?.classList.add("is-hover");
        dotRef.current?.classList.add("is-hover");
      } else {
        ringRef.current?.classList.remove("is-hover");
        dotRef.current?.classList.remove("is-hover");
      }
    };

    window.addEventListener("mousemove", move);
    window.addEventListener("mouseover", over);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [x, y]);

  return (
    <>
      <motion.div
        ref={ringRef}
        style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
        className="cursor-ring pointer-events-none fixed left-0 top-0 z-[90] hidden h-10 w-10 rounded-full border border-brand-red/70 mix-blend-difference transition-[width,height,opacity] duration-300 ease-brand lg:block"
      />
      <motion.div
        ref={dotRef}
        style={{ x: springX, y: springY, translateX: "-50%", translateY: "-50%" }}
        className="cursor-dot pointer-events-none fixed left-0 top-0 z-[91] hidden h-1.5 w-1.5 rounded-full bg-brand-red mix-blend-difference transition-transform duration-200 ease-brand lg:block"
      />
      <style jsx global>{`
        .cursor-ring.is-hover {
          width: 72px;
          height: 72px;
          opacity: 1;
          border-color: var(--brand-red);
        }
        .cursor-dot.is-hover {
          transform: translate(-50%, -50%) scale(0);
        }
      `}</style>
    </>
  );
}
