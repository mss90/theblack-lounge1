"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ChevronDown } from "lucide-react";
import { SafeImage } from "./SafeImage";
import { MagneticButton } from "./MagneticButton";
import { heroCopy, brand } from "@/lib/content";
import { EASE } from "@/lib/motion";

export function Hero() {
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // Parallax — image moves up ~18% as we scroll past hero.
  const yImage = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const yContent = useTransform(scrollYProgress, [0, 1], ["0%", "-8%"]);
  const opacityContent = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  return (
    <section
      ref={ref}
      id="top"
      className="relative h-[100svh] min-h-[680px] w-full overflow-hidden bg-brand-black"
    >
      {/* Ken-Burns image layer */}
      <motion.div style={{ y: yImage }} className="absolute inset-0">
        <div className="absolute inset-0 animate-ken-burns">
          <SafeImage
            src="/assets/images/hero.jpg"
            alt="Inside The Black Barber Lounge — warm amber pendant lamps over black leather chairs"
            fill
            priority
            sizes="100vw"
            cinematic
          />
        </div>
        {/* Gradient veils — push the image into the dark editorial palette */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/30 to-black" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-black/40" />
      </motion.div>

      {/* Headline + CTAs */}
      <motion.div
        style={{ y: yContent, opacity: opacityContent }}
        className="relative z-10 flex h-full flex-col justify-end pb-24 md:pb-32"
      >
        <div className="bbl-container">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.7, ease: EASE }}
            className="eyebrow text-brand-off/80"
          >
            {heroCopy.eyebrow}
          </motion.span>

          <h1 className="mt-8 max-w-[18ch] display text-9xl text-brand-off">
            <span aria-label={heroCopy.headlineWords.join(" ")}>
              {heroCopy.headlineWords.map((word, i) => {
                const isHobby = word.toLowerCase().startsWith("hobby");
                const isLifestyle = word.toLowerCase().startsWith("lifestyle");
                return (
                  <span key={`${word}-${i}`} className="reveal-mask mr-4">
                    <motion.span
                      initial={{ y: "110%" }}
                      animate={{ y: 0 }}
                      transition={{
                        delay: 0.9 + i * 0.04,
                        duration: 1.2,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={isHobby || isLifestyle ? "italic" : ""}
                    >
                      {word}
                    </motion.span>
                  </span>
                );
              })}
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.6, duration: 0.9, ease: EASE }}
            className="mt-10 max-w-md text-balance text-base leading-relaxed text-brand-off/70"
          >
            {heroCopy.sub}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.9, duration: 0.9, ease: EASE }}
            className="mt-12 flex flex-wrap items-center gap-4"
          >
            <MagneticButton href={heroCopy.primaryCta.href}>
              {heroCopy.primaryCta.label}
            </MagneticButton>
            <MagneticButton href={heroCopy.secondaryCta.href} variant="ghost" withArrow={false}>
              {heroCopy.secondaryCta.label}
            </MagneticButton>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.3, duration: 0.8 }}
        className="absolute inset-x-0 bottom-6 z-10 flex flex-col items-center gap-2 text-brand-off/60"
      >
        <span className="text-[10px] uppercase tracking-[0.4em]">Scroll</span>
        <motion.span
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown size={16} strokeWidth={1.4} />
        </motion.span>
      </motion.div>

      {/* Right-side vertical address marker */}
      <div className="pointer-events-none absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 rotate-90 flex-col items-center gap-3 text-[10px] uppercase tracking-[0.4em] text-brand-off/60 lg:flex">
        <span className="block h-px w-8 bg-brand-red" />
        <span>{brand.city} · Est. 2016</span>
      </div>
    </section>
  );
}
