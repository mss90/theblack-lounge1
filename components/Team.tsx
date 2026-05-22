"use client";

import { motion } from "framer-motion";
import { Instagram as InstagramIcon, Scissors } from "lucide-react";
import { team } from "@/lib/content";
import { EASE, viewportOnce } from "@/lib/motion";

/**
 * Team — editorial monogram cards.
 *
 * Photography-free by design: each barber is presented as a large
 * monogram lockup with the brand's signature red hairline, set in
 * the display serif. Reads as a luxury fashion-house team plate.
 */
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

        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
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
  // Two-letter initials from first + last name fragment.
  const initials = barber.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <motion.a
      href={`https://instagram.com/${barber.instagram.replace("@", "")}`}
      target="_blank"
      rel="noreferrer"
      data-cursor="hover"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ duration: 0.8, delay: index * 0.08, ease: EASE }}
      className="group relative block overflow-hidden border border-white/[0.06] bg-brand-black transition-colors duration-500 ease-brand hover:border-brand-red/60"
    >
      {/* Monogram plate */}
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        {/* Layered dark background with subtle radial warmth */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 80% at 20% 15%, #1a1310 0%, #0a0a0a 55%, #050505 100%)",
          }}
        />
        {/* Vertical red hairline that scales in on hover */}
        <span
          aria-hidden
          className="absolute left-0 top-0 h-full w-px origin-top scale-y-0 bg-brand-red transition-transform duration-700 ease-brand group-hover:scale-y-100"
        />
        {/* Number badge */}
        <div className="absolute left-5 top-5 flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-brand-off/85">
          <span className="h-px w-5 bg-brand-red" />
          {String(index + 1).padStart(2, "0")}
        </div>
        {/* Diagonal scissors mark, faint */}
        <Scissors
          size={28}
          strokeWidth={1.1}
          className="absolute right-5 top-5 text-brand-off/15 transition-colors duration-500 group-hover:text-brand-red/60"
        />

        {/* Monogram (default) ↔ Philosophy (on hover) cross-fade */}
        <div className="absolute inset-0 flex items-center justify-center px-6">
          <span
            aria-hidden
            className="display select-none text-[clamp(7rem,16vw,11rem)] leading-none text-brand-off/95 transition-all duration-700 ease-brand group-hover:scale-95 group-hover:opacity-0"
          >
            {initials}
          </span>
          {barber.philosophy && (
            <p className="absolute inset-x-6 text-center display text-[clamp(1.25rem,2.4vw,1.875rem)] leading-[1.15] italic tracking-tight text-brand-off opacity-0 transition-opacity duration-700 ease-brand group-hover:opacity-100">
              &ldquo;{barber.philosophy}&rdquo;
            </p>
          )}
        </div>

        {/* Specialty tag bottom-left */}
        <div className="absolute bottom-5 left-5 flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-brand-off/55">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-red" />
          {barber.role.split("·").slice(-1)[0]?.trim() ?? barber.role}
        </div>

        {/* Instagram chip bottom-right */}
        <div className="absolute bottom-5 right-5 flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-brand-off backdrop-blur-md transition-colors group-hover:border-brand-red group-hover:text-brand-red">
          <InstagramIcon size={12} strokeWidth={1.5} />
          {barber.instagram}
        </div>

        {/* Film grain micro-overlay */}
        <div
          className="absolute inset-0 opacity-[0.06] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
          }}
        />
      </div>

      <div className="px-5 py-5">
        <h3 className="display text-2xl tracking-tight text-brand-off">
          {barber.name}
        </h3>
        <p className="mt-1 text-[11px] uppercase tracking-[0.28em] text-brand-off/55">
          {barber.role}
        </p>
      </div>
    </motion.a>
  );
}
