"use client";

import { motion } from "framer-motion";
import { Instagram as InstagramIcon, ArrowUpRight } from "lucide-react";
import { brand } from "@/lib/content";
import { EASE, viewportOnce } from "@/lib/motion";

/**
 * Instagram — editorial follow panel.
 *
 * No photo grid (would only stale-date the second we publish). Instead
 * we lead with the handle, social proof (follower count), and a single
 * confident CTA — luxury fashion-house playbook.
 */
export function Instagram() {
  const tags = [
    "FADES",
    "BEARDS",
    "HOT TOWEL",
    "COLOR",
    "SPA",
    "LOUNGE",
  ];

  return (
    <section id="instagram" className="section relative bg-brand-black">
      <div className="bbl-container">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.9, ease: EASE }}
          className="relative overflow-hidden border border-white/[0.06]"
        >
          {/* Warm radial wash */}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(80% 100% at 80% 40%, rgba(229, 32, 42, 0.22) 0%, rgba(180, 80, 30, 0.10) 35%, transparent 70%), radial-gradient(100% 90% at 15% 80%, rgba(255, 170, 80, 0.10) 0%, transparent 60%), #0a0a0a"
            }}
          />
          {/* Film grain */}
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.06] mix-blend-overlay"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.95' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
            }}
          />
          {/* Top hairline */}
          <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-brand-red/70" />

          <div className="relative flex flex-col gap-12 px-6 py-14 md:px-12 md:py-20 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:px-16 lg:py-24">
            <div className="max-w-2xl">
              <span className="eyebrow">Follow</span>
              <h2 className="mt-6 display text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.95] tracking-tightest text-brand-off">
                @{brand.instagramHandle}
              </h2>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-brand-off/65">
                See the work the moment it leaves the chair. New cuts, beards,
                and atmosphere from the lounge — published daily.
              </p>

              {/* Tag row */}
              <div className="mt-10 flex flex-wrap gap-2">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="border border-white/15 px-3 py-1.5 text-[10px] uppercase tracking-[0.28em] text-brand-off/70"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-8 lg:items-end">
              {/* Stat block */}
              <div className="flex items-end gap-8">
                <Stat value={brand.instagramFollowers} label="Followers" />
                <span className="h-12 w-px bg-white/10" />
                <Stat value="Daily" label="Posts" />
              </div>

              <a
                href={brand.instagramUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="hover"
                className="group inline-flex items-center gap-4 border border-brand-red bg-brand-red px-8 py-5 text-[11px] uppercase tracking-[0.32em] text-brand-off transition-colors hover:bg-brand-red-deep"
              >
                <InstagramIcon size={16} strokeWidth={1.5} />
                <span className="font-medium">Follow the lounge</span>
                <ArrowUpRight
                  size={14}
                  strokeWidth={1.6}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
            </div>
          </div>

          {/* Bottom hairline */}
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-white/[0.06]" />
        </motion.div>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-right lg:text-right">
      <div className="display text-4xl leading-none text-brand-off lg:text-5xl">
        {value}
      </div>
      <div className="mt-2 text-[10px] uppercase tracking-[0.32em] text-brand-off/55">
        {label}
      </div>
    </div>
  );
}
