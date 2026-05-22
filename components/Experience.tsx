"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { experienceChapters } from "@/lib/content";
import { EASE } from "@/lib/motion";

/**
 * Horizontally-pinned scroll section — typographic chapter plates.
 *
 * The outer section is N viewports tall. The inner `sticky` wrapper pins
 * to the top while scroll progress is mapped to a horizontal translate
 * of the chapters row. Behaves natively under Lenis smooth scroll.
 *
 * Each chapter's right column is a typographic plate (no photo): a
 * sequence of editorial verbs, the last set in italic at larger scale,
 * over a quiet amber radial wash with grain.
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

                {/* Typographic plate — no photo */}
                <div className="lg:col-span-7">
                  <ChapterPlate chap={chap} index={i} />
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

// Per-chapter words: editorial verbs that visually stand in for the
// photo. Sequence reads as the chapter unfolds.
const CHAPTER_WORDS: Record<string, string[]> = {
  "01": ["Pour", "Settle", "Low light", "Begin"],
  "02": ["Listen", "Map", "Consult", "Decide"],
  "03": ["Cut", "Blade", "Comb", "Shape"],
  "04": ["Towel", "Talc", "Mirror", "Walk"],
};

function ChapterPlate({
  chap,
  index,
}: {
  chap: (typeof experienceChapters)[number];
  index: number;
}) {
  const words = CHAPTER_WORDS[chap.numeral] ?? [];
  return (
    <div className="relative aspect-video w-full overflow-hidden border border-white/[0.06] bg-brand-ink">
      {/* Ambient warmth */}
      <span
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 30% 20%, rgba(215,38,61,0.06) 0%, rgba(215,38,61,0) 55%)," +
            "radial-gradient(80% 70% at 80% 90%, rgba(244,239,230,0.04) 0%, rgba(244,239,230,0) 60%)," +
            "#101010",
        }}
      />
      {/* Grain */}
      <span
        aria-hidden
        className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        }}
      />
      {/* Top hairline */}
      <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-brand-red/50" />

      {/* Editorial word column */}
      <div className="relative flex h-full flex-col items-end justify-center px-8 text-right md:px-14">
        <span className="text-[10px] uppercase tracking-[0.32em] text-brand-off/55">
          Chapter · {chap.numeral}
        </span>
        <div className="mt-6 flex flex-col items-end gap-2">
          {words.map((w, i) => (
            <motion.span
              key={w}
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 + i * 0.08, duration: 0.7, ease: EASE }}
              className={`display leading-none tracking-tightest text-brand-off ${
                i === words.length - 1
                  ? "text-[clamp(2.5rem,5vw,4rem)] italic text-brand-off/95"
                  : "text-[clamp(1.5rem,3vw,2.25rem)] text-brand-off/70"
              }`}
            >
              {w}.
            </motion.span>
          ))}
        </div>
        <span aria-hidden className="mt-8 inline-block h-px w-16 bg-brand-red" />
      </div>

      {/* Subtle index numeral, bottom-left */}
      <span
        aria-hidden
        className="absolute bottom-6 left-8 text-[10px] uppercase tracking-[0.32em] text-brand-off/35"
      >
        {String(index + 1).padStart(2, "0")} / {String(experienceChapters.length).padStart(2, "0")}
      </span>
    </div>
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
