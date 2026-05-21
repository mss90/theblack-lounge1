"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { SafeImage } from "./SafeImage";
import { experienceChapters } from "@/lib/content";
import { EASE, viewportOnce } from "@/lib/motion";

/**
 * Horizontally-pinned scroll section.
 *
 * The outer section is N viewports tall. The inner `sticky` wrapper pins
 * to the top while the scroll progress is mapped to a horizontal translate
 * of the chapters row. Behaves natively under Lenis smooth scroll.
 */
export function Experience() {
  const containerRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // 4 chapters → translate from 0% to -75% (showing 1 of 4 at a time)
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-75%"]);

  return (
    <section
      id="experience"
      ref={containerRef}
      className="relative bg-brand-black"
      style={{ height: `${experienceChapters.length * 100}vh` }}
    >
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        {/* Header pinned at top */}
        <div className="bbl-container pointer-events-none absolute inset-x-0 top-10 z-10 flex items-start justify-between md:top-14">
          <div>
            <span className="eyebrow">The Experience</span>
            <h2 className="mt-4 display text-3xl leading-[1] tracking-tightest md:text-5xl">
              Four chapters.
            </h2>
          </div>
          <ProgressBar progress={scrollYProgress} />
        </div>

        {/* Horizontal track */}
        <motion.div style={{ x }} className="flex h-full items-center">
          {experienceChapters.map((chap, i) => (
            <article
              key={chap.numeral}
              className="relative flex h-full w-screen shrink-0 items-center"
            >
              <div className="bbl-container grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
                {/* Numeral + caption */}
                <div className="lg:col-span-5 lg:pl-4">
                  <div className="flex items-baseline gap-6">
                    <span
                      className="display block leading-none text-brand-red"
                      style={{ fontSize: "clamp(6rem, 12vw, 11rem)" }}
                    >
                      {chap.numeral}
                    </span>
                    <span className="h-px w-12 bg-brand-red/60" />
                  </div>
                  <h3 className="mt-6 display text-[clamp(2.5rem,5vw,4.5rem)] leading-[1] tracking-tightest text-brand-off">
                    {chap.title}.
                  </h3>
                  <p className="mt-6 max-w-md text-[17px] leading-relaxed text-brand-off/70">
                    {chap.caption}
                  </p>
                  <div className="mt-10 flex items-center gap-3 text-[10px] uppercase tracking-[0.32em] text-brand-off/55">
                    <span className="h-px w-6 bg-brand-red" />
                    Chapter {i + 1} of {experienceChapters.length}
                  </div>
                </div>

                {/* Image */}
                <div className="lg:col-span-7">
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={viewportOnce}
                    transition={{ duration: 1.1, ease: EASE }}
                    className="relative aspect-[5/4] w-full overflow-hidden md:aspect-[3/2]"
                  >
                    <SafeImage
                      src={chap.image}
                      alt={`${chap.title} — The Black Barber Lounge`}
                      fill
                      sizes="(min-width: 1024px) 60vw, 100vw"
                      wrapperClassName="absolute inset-0"
                    />
                    <div className="absolute inset-0 bg-gradient-to-tr from-black/40 via-transparent to-transparent" />
                  </motion.div>
                </div>
              </div>
            </article>
          ))}
        </motion.div>

        {/* Bottom hint */}
        <div className="pointer-events-none absolute inset-x-0 bottom-10 z-10 flex justify-center text-[10px] uppercase tracking-[0.4em] text-brand-off/45">
          Continue scrolling
        </div>
      </div>
    </section>
  );
}

function ProgressBar({
  progress,
}: {
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
}) {
  const scaleX = useTransform(progress, [0, 1], [0, 1]);
  return (
    <div className="hidden w-40 md:block">
      <div className="relative h-px w-full bg-white/10">
        <motion.span
          style={{ scaleX, transformOrigin: "left" }}
          className="absolute inset-0 block bg-brand-red"
        />
      </div>
      <div className="mt-2 text-right text-[10px] uppercase tracking-[0.32em] text-brand-off/55">
        Progress
      </div>
    </div>
  );
}
