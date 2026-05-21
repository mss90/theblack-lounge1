"use client";

import { motion } from "framer-motion";
import { Instagram as InstagramIcon, ArrowUpRight } from "lucide-react";
import { SafeImage } from "./SafeImage";
import { instagramImages, brand } from "@/lib/content";
import { EASE, viewportOnce } from "@/lib/motion";

export function Instagram() {
  return (
    <section id="instagram" className="section relative bg-brand-black">
      <div className="bbl-container">
        <div className="mb-14 flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="eyebrow">Follow</span>
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.9, ease: EASE }}
              className="mt-6 display text-[clamp(2.5rem,6vw,5.5rem)] leading-[1.02] tracking-tightest"
            >
              @{brand.instagramHandle}
            </motion.h2>
            <p className="mt-4 text-sm text-brand-off/55">
              See the work the moment it leaves the chair.
            </p>
          </div>

          <a
            href={brand.instagramUrl}
            target="_blank"
            rel="noreferrer"
            data-cursor="hover"
            className="group inline-flex items-center gap-4 border border-brand-red bg-brand-red px-6 py-4 text-[11px] uppercase tracking-[0.28em] text-brand-off transition-colors hover:bg-brand-red-deep"
          >
            <InstagramIcon size={16} strokeWidth={1.5} />
            <span className="font-medium">{brand.instagramFollowers} already follow</span>
            <ArrowUpRight size={14} strokeWidth={1.6} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        {/* 3 x 3 grid */}
        <div className="grid grid-cols-3 gap-2 md:gap-3">
          {instagramImages.map((src, i) => (
            <motion.a
              key={src}
              href={brand.instagramUrl}
              target="_blank"
              rel="noreferrer"
              data-cursor="hover"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.7, delay: (i % 3) * 0.06, ease: EASE }}
              className="group relative aspect-square overflow-hidden bg-brand-ink"
            >
              <SafeImage
                src={src}
                alt={`@${brand.instagramHandle} — post ${i + 1}`}
                fill
                sizes="(min-width: 1024px) 33vw, 33vw"
                wrapperClassName="absolute inset-0 transition-transform duration-[1200ms] ease-brand group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/40" />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <InstagramIcon size={22} strokeWidth={1.4} className="text-brand-off" />
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
