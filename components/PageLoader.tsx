"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";

/**
 * Page-load overlay. Black sheet with the official logo lockup;
 * wipes vertically after ~1.2s.
 *
 * Logo elements stagger in (red THE box → BLACK → subtitle → founder line)
 * before the whole sheet exits upward.
 */
export function PageLoader() {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setOpen(false), 1400);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="page-loader"
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.95, ease: [0.85, 0, 0.15, 1] }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-black"
          aria-hidden
        >
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-4"
          >
            <Logo variant="stacked" size="lg" showFounder />
            <motion.span
              initial={{ width: 0 }}
              animate={{ width: "120px" }}
              transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 block h-px bg-brand-red"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
