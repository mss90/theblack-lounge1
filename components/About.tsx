"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { SafeImage } from "./SafeImage";
import { aboutCopy, brand } from "@/lib/content";
import { EASE, viewportOnce } from "@/lib/motion";

export function About() {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <section id="about" className="section relative bg-brand-black">
      <div className="bbl-container">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Image column — `relative` here so useScroll has a positioned target */}
          <div ref={ref} className="relative lg:col-span-5">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={viewportOnce}
              transition={{ duration: 1, ease: EASE }}
              className="relative aspect-[3/4] overflow-hidden"
            >
              <motion.div style={{ y }} className="absolute inset-[-8%]">
                <SafeImage
                  src={aboutCopy.image}
                  alt={`${brand.founder}, founder of ${brand.name}`}
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                />
              </motion.div>
              {/* Floating red caption */}
              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.32em] text-brand-off/70">
                    Tallet El Khayat · Beirut
                  </span>
                  <span className="mt-1 block text-[10px] uppercase tracking-[0.32em] text-brand-red">
                    Founded by {brand.founder}
                  </span>
                </div>
                <span className="h-px w-12 bg-brand-red" />
              </div>
            </motion.div>
          </div>

          {/* Copy column */}
          <div className="lg:col-span-7 lg:pl-8">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.7, ease: EASE }}
              className="eyebrow"
            >
              {aboutCopy.eyebrow}
            </motion.span>

            <h2 className="mt-6 display text-[clamp(2.5rem,5.5vw,5rem)] leading-[1.02] tracking-tightest text-brand-off">
              {aboutCopy.heading.split(" ").map((word, i) => (
                <span key={i} className="reveal-mask mr-2">
                  <motion.span
                    initial={{ y: "110%" }}
                    whileInView={{ y: 0 }}
                    viewport={viewportOnce}
                    transition={{ delay: 0.05 * i, duration: 0.9, ease: EASE }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h2>

            <div className="mt-10 max-w-xl space-y-6 text-[17px] leading-relaxed text-brand-off/75">
              {aboutCopy.body.map((para, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce}
                  transition={{ delay: 0.15 + i * 0.12, duration: 0.9, ease: EASE }}
                >
                  {i === 0 ? (
                    <span className="text-brand-off">{para}</span>
                  ) : (
                    para
                  )}
                </motion.p>
              ))}
            </div>

            {/* Stats row */}
            <div className="mt-12 grid grid-cols-3 gap-6 border-t border-white/[0.06] pt-8">
              {aboutCopy.stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce}
                  transition={{ delay: 0.3 + i * 0.1, duration: 0.7, ease: EASE }}
                >
                  <div className="display text-4xl text-brand-off">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-[10px] uppercase tracking-[0.3em] text-brand-off/55">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
