"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { testimonials } from "@/lib/content";
import { EASE, viewportOnce } from "@/lib/motion";

const AUTO_MS = 6500;

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % testimonials.length), AUTO_MS);
    return () => clearTimeout(t);
  }, [index, paused]);

  const t = testimonials[index];

  return (
    <section
      id="testimonials"
      className="section relative overflow-hidden bg-brand-black"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="bbl-container">
        <div className="mb-14 flex items-end justify-between gap-6">
          <div>
            <span className="eyebrow">Word of Mouth</span>
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.9, ease: EASE }}
              className="mt-6 display text-[clamp(2.5rem,6vw,5.5rem)] leading-[1.02] tracking-tightest"
            >
              What our regulars <span className="italic text-brand-off/85">say.</span>
            </motion.h2>
          </div>
        </div>

        <div className="relative mx-auto max-w-4xl">
          {/* Oversized red quote mark */}
          <Quote
            aria-hidden
            size={220}
            strokeWidth={0.6}
            className="pointer-events-none absolute -left-6 -top-10 text-brand-red/20 md:-left-16 md:-top-16"
          />

          <AnimatePresence mode="wait">
            <motion.figure
              key={index}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="relative"
            >
              <div className="flex items-center gap-1.5 text-brand-red">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} size={16} strokeWidth={1.4} fill="currentColor" />
                ))}
              </div>

              <blockquote className="mt-8 display text-[clamp(1.6rem,3.6vw,2.6rem)] leading-[1.25] tracking-tight text-brand-off">
                &ldquo;{t.quote}&rdquo;
              </blockquote>

              <figcaption className="mt-10 flex items-center justify-between border-t border-white/[0.06] pt-6">
                <div>
                  <div className="text-sm font-medium uppercase tracking-[0.18em] text-brand-off">
                    {t.name}
                  </div>
                  {t.context && (
                    <div className="mt-1 text-[10px] uppercase tracking-[0.3em] text-brand-off/55">
                      {t.context}
                    </div>
                  )}
                </div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-brand-off/55">
                  {String(index + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}
                </div>
              </figcaption>
            </motion.figure>
          </AnimatePresence>

          {/* Controls */}
          <div className="mt-10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to testimonial ${i + 1}`}
                  suppressHydrationWarning
                  className="h-1.5 transition-all duration-500 ease-brand"
                  style={{
                    width: index === i ? "32px" : "12px",
                    background: index === i ? "var(--brand-red)" : "rgba(244,239,230,0.18)",
                  }}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIndex((i) => (i - 1 + testimonials.length) % testimonials.length)}
                aria-label="Previous"
                suppressHydrationWarning
                className="rounded-full border border-white/10 p-2 text-brand-off/70 hover:border-brand-red hover:text-brand-red"
              >
                <ChevronLeft size={16} strokeWidth={1.4} />
              </button>
              <button
                type="button"
                onClick={() => setIndex((i) => (i + 1) % testimonials.length)}
                aria-label="Next"
                suppressHydrationWarning
                className="rounded-full border border-white/10 p-2 text-brand-off/70 hover:border-brand-red hover:text-brand-red"
              >
                <ChevronRight size={16} strokeWidth={1.4} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
