"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { SafeImage } from "./SafeImage";
import { galleryImages, marqueeImages } from "@/lib/content";
import { EASE, viewportOnce } from "@/lib/motion";
import { cx } from "@/lib/utils";

/**
 * Gallery — masonry-by-CSS-columns + auto-scrolling marquee row + lightbox.
 * Keyboard nav: ←/→ between images, Esc to close.
 */
export function Gallery() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const next = useCallback(
    () =>
      setOpenIndex((cur) =>
        cur === null ? cur : (cur + 1) % galleryImages.length
      ),
    []
  );
  const prev = useCallback(
    () =>
      setOpenIndex((cur) =>
        cur === null
          ? cur
          : (cur - 1 + galleryImages.length) % galleryImages.length
      ),
    []
  );
  const close = useCallback(() => setOpenIndex(null), []);

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [openIndex, next, prev, close]);

  return (
    <section id="gallery" className="section relative bg-brand-black">
      <div className="bbl-container">
        <div className="mb-14 flex items-end justify-between gap-6">
          <div>
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.7, ease: EASE }}
              className="eyebrow"
            >
              The Work
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
              className="mt-6 display text-[clamp(2.5rem,6vw,5.5rem)] leading-[1.02] tracking-tightest"
            >
              A portfolio in <span className="italic text-brand-off/85">precision.</span>
            </motion.h2>
          </div>
          <div className="hidden text-right text-[10px] uppercase tracking-[0.32em] text-brand-off/55 md:block">
            {galleryImages.length} pieces · click to expand
          </div>
        </div>

        {/* CSS-column masonry */}
        <div className="columns-1 gap-4 [column-fill:_balance] sm:columns-2 md:gap-5 lg:columns-3 xl:gap-6">
          {galleryImages.map((src, i) => (
            <motion.button
              type="button"
              key={src}
              onClick={() => setOpenIndex(i)}
              data-cursor="hover"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.9, delay: (i % 6) * 0.05, ease: EASE }}
              className={cx(
                "group mb-4 block w-full break-inside-avoid overflow-hidden md:mb-5 xl:mb-6",
                // Vary aspect to make the masonry interesting
                i % 5 === 0
                  ? "aspect-[4/5]"
                  : i % 5 === 1
                    ? "aspect-[3/4]"
                    : i % 5 === 2
                      ? "aspect-square"
                      : i % 5 === 3
                        ? "aspect-[4/5]"
                        : "aspect-[3/2]"
              )}
            >
              <div className="relative h-full w-full overflow-hidden bg-brand-ink">
                <SafeImage
                  src={src}
                  alt={`The Black Barber Lounge — gallery ${i + 1}`}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  wrapperClassName="absolute inset-0 transition-transform duration-[1400ms] ease-brand group-hover:scale-[1.04]"
                />
                {/* Hover veil with hairline */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="absolute bottom-4 left-4 flex items-center gap-2 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  <span className="h-px w-6 bg-brand-red" />
                  <span className="text-[10px] uppercase tracking-[0.3em] text-brand-off">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Infinite marquee row */}
      <div className="mt-16 overflow-hidden border-y border-white/[0.06] py-8">
        <div className="flex w-max animate-marquee gap-5">
          {[...marqueeImages, ...marqueeImages].map((src, i) => (
            <div
              key={`${src}-${i}`}
              className="relative h-40 w-64 shrink-0 overflow-hidden bg-brand-ink md:h-52 md:w-80"
            >
              <SafeImage
                src={src}
                alt={`Lounge moment ${i + 1}`}
                fill
                sizes="320px"
                wrapperClassName="absolute inset-0"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {openIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm md:p-12"
            onClick={close}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                close();
              }}
              aria-label="Close"
              className="absolute right-6 top-6 z-10 rounded-full border border-white/15 p-2 text-brand-off hover:border-brand-red hover:text-brand-red"
            >
              <X size={18} strokeWidth={1.4} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              aria-label="Previous"
              className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/15 p-3 text-brand-off hover:border-brand-red hover:text-brand-red md:left-8"
            >
              <ChevronLeft size={20} strokeWidth={1.4} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              aria-label="Next"
              className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/15 p-3 text-brand-off hover:border-brand-red hover:text-brand-red md:right-8"
            >
              <ChevronRight size={20} strokeWidth={1.4} />
            </button>

            <motion.div
              key={openIndex}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="relative h-full max-h-[80vh] w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <SafeImage
                src={galleryImages[openIndex]}
                alt={`Gallery image ${openIndex + 1}`}
                fill
                sizes="80vw"
                wrapperClassName="absolute inset-0"
              />
              <div className="absolute -bottom-10 left-0 flex items-center gap-3 text-[10px] uppercase tracking-[0.32em] text-brand-off/70">
                <span className="h-px w-8 bg-brand-red" />
                {String(openIndex + 1).padStart(2, "0")} / {String(galleryImages.length).padStart(2, "0")}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
