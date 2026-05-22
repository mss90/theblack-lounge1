"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Menu, X, Phone } from "lucide-react";
import { brand, navLinks } from "@/lib/content";
import { cx } from "@/lib/utils";
import { Logo } from "./Logo";

/**
 * Sticky top nav.
 * - Transparent over the hero
 * - Gains a blurred dark background after the first viewport of scroll
 * - Mobile: full-screen overlay menu
 */
export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Track active section via IntersectionObserver for the red dot indicator.
  useEffect(() => {
    const ids = navLinks.map((l) => l.href.replace("#", ""));
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    if (!sections.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <header
        className={cx(
          "fixed inset-x-0 top-0 z-50 transition-colors duration-500 ease-brand",
          scrolled
            ? "backdrop-blur-md bg-brand-black/70 border-b border-white/[0.06]"
            : "bg-transparent"
        )}
      >
        <div className="bbl-container flex h-[72px] items-center justify-between">
          <a href="#top" className="flex items-center gap-3" aria-label={brand.name}>
            <Logo variant="compact" size="md" />
            <span className="hidden text-[10px] uppercase tracking-[0.32em] text-brand-off/55 lg:inline">
              Barber Lounge &amp; Spa
            </span>
          </a>

          <nav className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => {
              const isActive = active === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className="group relative text-[11px] uppercase tracking-[0.28em] text-brand-off/80 transition-colors hover:text-brand-off"
                >
                  <span className="relative inline-flex items-center gap-2">
                    <span
                      className={cx(
                        "h-1 w-1 rounded-full transition-all duration-500 ease-brand",
                        isActive ? "bg-brand-red opacity-100 scale-100" : "bg-brand-red opacity-0 scale-0"
                      )}
                    />
                    {link.label}
                  </span>
                  <span className="pointer-events-none absolute -bottom-1 left-0 h-px w-0 bg-brand-red transition-all duration-500 ease-brand group-hover:w-full" />
                </a>
              );
            })}
          </nav>

          <div className="hidden lg:block">
            <a
              href="#visit"
              className="magnetic-btn"
              style={{ padding: "0.7rem 1.3rem", fontSize: "0.7rem", letterSpacing: "0.22em" }}
            >
              Book Your Chair
            </a>
          </div>

          {/* Mobile book + menu — booking always one tap away */}
          <div className="flex items-center gap-3 lg:hidden">
            <a
              href="#visit"
              className="border border-brand-red bg-brand-red px-3.5 py-1.5 text-[10px] uppercase tracking-[0.24em] text-brand-off transition-colors hover:bg-brand-red-deep"
            >
              Book
            </a>
            <a
              href={`tel:${brand.phoneTel}`}
              aria-label="Call the lounge"
              className="rounded-full border border-white/10 p-2 text-brand-off/80 hover:border-brand-red hover:text-brand-red"
            >
              <Phone size={16} strokeWidth={1.5} />
            </a>
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
              className="rounded-full border border-white/10 p-2 text-brand-off/80 hover:border-brand-red hover:text-brand-red"
            >
              <Menu size={18} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[80] bg-brand-black lg:hidden"
          >
            <div className="flex h-full flex-col p-8">
              <div className="flex items-center justify-between">
                <Logo variant="compact" size="md" />
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="rounded-full border border-white/10 p-2 hover:border-brand-red hover:text-brand-red"
                >
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>
              <nav className="mt-16 flex flex-1 flex-col gap-6">
                {navLinks.map((link, i) => (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="display text-5xl tracking-tightest text-brand-off"
                  >
                    {link.label}
                    <span className="ml-3 align-top text-xs text-brand-red">·</span>
                  </motion.a>
                ))}
              </nav>
              <a href="#visit" onClick={() => setOpen(false)} className="magnetic-btn justify-center">
                Book Your Chair
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
