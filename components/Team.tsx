"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Instagram as InstagramIcon } from "lucide-react";
import { SafeImage } from "./SafeImage";
import { team } from "@/lib/content";
import { EASE, viewportOnce } from "@/lib/motion";

export function Team() {
  return (
    <section id="team" className="section relative bg-brand-ink">
      <div className="bbl-container">
        <div className="mb-16 flex items-end justify-between gap-6">
          <div>
            <span className="eyebrow">The Hands</span>
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.9, ease: EASE }}
              className="mt-6 display text-[clamp(2.5rem,6vw,5.5rem)] leading-[1.02] tracking-tightest"
            >
              The barbers <span className="italic text-brand-off/85">behind the lounge.</span>
            </motion.h2>
          </div>
          <p className="hidden max-w-xs text-right text-[13px] leading-relaxed text-brand-off/55 md:block">
            Led by founder Mohamad Taki. Combined, our chairs hold more than
            three decades of barbering — each one carries a specialty.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((b, i) => (
            <BarberCard key={b.name} barber={b} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function BarberCard({
  barber,
  index,
}: {
  barber: (typeof team)[number];
  index: number;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ duration: 0.8, delay: index * 0.08, ease: EASE }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      data-cursor="hover"
      className="group"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-brand-black">
        {/* Base portrait */}
        <SafeImage
          src={barber.portrait}
          alt={`${barber.name} — ${barber.role}`}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          wrapperClassName="absolute inset-0 transition-transform duration-[1400ms] ease-brand group-hover:scale-105"
        />
        {/* Hover action image cross-fades on top */}
        <motion.div
          initial={false}
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="absolute inset-0"
        >
          <SafeImage
            src={barber.action}
            alt={`${barber.name} mid-cut`}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            wrapperClassName="absolute inset-0"
          />
        </motion.div>

        {/* Number badge */}
        <div className="absolute left-5 top-5 flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-brand-off">
          <span className="h-px w-5 bg-brand-red" />
          {String(index + 1).padStart(2, "0")}
        </div>

        {/* Instagram tag */}
        <a
          href={`https://instagram.com/${barber.instagram.replace("@", "")}`}
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-5 right-5 flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-brand-off backdrop-blur-md transition-colors hover:border-brand-red hover:text-brand-red"
          onClick={(e) => e.stopPropagation()}
        >
          <InstagramIcon size={12} strokeWidth={1.5} />
          {barber.instagram}
        </a>
      </div>

      <div className="mt-5">
        <h3 className="display text-2xl tracking-tight text-brand-off">
          {barber.name}
        </h3>
        <p className="mt-1 text-[11px] uppercase tracking-[0.28em] text-brand-off/55">
          {barber.role}
        </p>
      </div>
    </motion.div>
  );
}
