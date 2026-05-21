"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { cx, prefersReducedMotion } from "@/lib/utils";

type Props = {
  href?: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
  onClick?: () => void;
  /** When true, renders an `<button>` instead of `<a>`. */
  asButton?: boolean;
  type?: "button" | "submit" | "reset";
  withArrow?: boolean;
};

/**
 * A magnetic CTA — the button subtly follows the cursor when nearby.
 * Falls back to a static button on touch / reduced motion.
 */
export function MagneticButton({
  href,
  children,
  variant = "primary",
  className,
  onClick,
  asButton,
  type = "button",
  withArrow = true,
}: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const cx2 = rect.left + rect.width / 2;
      const cy2 = rect.top + rect.height / 2;
      const dx = e.clientX - cx2;
      const dy = e.clientY - cy2;
      const dist = Math.hypot(dx, dy);
      const radius = Math.max(rect.width, rect.height) * 1.1;
      if (dist < radius) {
        const strength = 0.32;
        x.set(dx * strength);
        y.set(dy * strength);
      } else {
        x.set(0);
        y.set(0);
      }
    };
    const onLeave = () => {
      x.set(0);
      y.set(0);
    };

    window.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [x, y]);

  const content = (
    <motion.span
      style={{ x: sx, y: sy }}
      className={cx("magnetic-btn", variant === "ghost" && "ghost", className)}
    >
      <span>{children}</span>
      {withArrow && <ArrowUpRight size={14} strokeWidth={1.6} />}
    </motion.span>
  );

  if (asButton || !href) {
    return (
      <button
        ref={ref as React.RefObject<HTMLButtonElement>}
        type={type}
        onClick={onClick}
        className="inline-block"
      >
        {content}
      </button>
    );
  }
  return (
    <a
      ref={ref as React.RefObject<HTMLAnchorElement>}
      href={href}
      onClick={onClick}
      className="inline-block"
    >
      {content}
    </a>
  );
}
