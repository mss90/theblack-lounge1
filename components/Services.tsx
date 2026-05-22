"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Plus, ArrowUpRight } from "lucide-react";
import { services } from "@/lib/content";
import { EASE, viewportOnce } from "@/lib/motion";
import { cx } from "@/lib/utils";

export function Services() {
  const [active, setActive] = useState<number | null>(null);

  // Lounge Package is featured separately at the bottom — the rest run
  // in the grid in their authored order.
  const featured = services.find((s) => s.name === "The Lounge Package");
  const ritualGrid = services.filter((s) => s.name !== "The Lounge Package");

  return (
    <section id="services" className="section relative bg-brand-black">
      <div className="bbl-container">
        <div className="mb-16 flex flex-col items-start gap-6 md:mb-20 md:flex-row md:items-end md:justify-between">
          <div>
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.7, ease: EASE }}
              className="eyebrow"
            >
              The Services
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
              className="mt-6 display text-[clamp(2.5rem,6vw,5.5rem)] leading-[1.02] tracking-tightest"
            >
              Eight rituals. <br />
              <span className="italic text-brand-off/85">One standard.</span>
            </motion.h2>
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={viewportOnce}
            transition={{ duration: 0.9, delay: 0.3 }}
            className="max-w-sm text-base leading-relaxed text-brand-off/65"
          >
            Every appointment opens with a consultation. Every cut closes with a
            hot towel. Prices in USD and LBP. Reserve online or by phone.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 gap-px bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-3">
          {ritualGrid.map((service, i) => (
            <ServiceCard
              key={service.name}
              service={service}
              index={i}
              isActive={active === i}
              onToggle={() => setActive((cur) => (cur === i ? null : i))}
            />
          ))}
        </div>

        {featured && <FeaturedPackage service={featured} />}
      </div>
    </section>
  );
}

function FeaturedPackage({ service }: { service: (typeof services)[number] }) {
  return (
    <motion.a
      href="#visit"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ duration: 0.9, ease: EASE }}
      data-cursor="hover"
      className="group relative mt-px block overflow-hidden border-t border-white/[0.06] bg-brand-black transition-colors duration-500 ease-brand hover:bg-brand-ink"
    >
      {/* Top hairline + chapter mark */}
      <div className="flex items-center gap-3 px-8 pt-8 md:px-12 md:pt-12">
        <span className="h-1.5 w-1.5 bg-brand-red" />
        <span className="text-[10px] uppercase tracking-[0.32em] text-brand-off/55">
          The Feature
        </span>
      </div>

      <div className="grid grid-cols-1 gap-10 px-8 py-10 md:grid-cols-12 md:gap-14 md:px-12 md:py-16">
        <div className="md:col-span-7">
          <h3 className="display text-[clamp(2.25rem,5vw,4.5rem)] leading-[0.98] tracking-tightest text-brand-off">
            {service.name}.
          </h3>
          <p className="mt-8 max-w-xl text-[16px] leading-relaxed text-brand-off/75">
            {service.description}
          </p>

          <div className="mt-10 inline-flex items-center gap-3 border-b border-brand-red pb-1 text-[11px] uppercase tracking-[0.32em] text-brand-off transition-colors group-hover:text-brand-red">
            Reserve the package
            <ArrowUpRight
              size={14}
              strokeWidth={1.6}
              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </div>
        </div>

        <div className="md:col-span-5 md:border-l md:border-white/[0.06] md:pl-12">
          <dl className="space-y-8">
            <div>
              <dt className="text-[10px] uppercase tracking-[0.32em] text-brand-off/45">
                Investment
              </dt>
              <dd className="mt-2 display text-5xl tracking-tightest text-brand-off">
                {service.priceUSD}
              </dd>
              <dd className="mt-1 text-[10px] uppercase tracking-[0.32em] text-brand-off/55">
                {service.priceLBP}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.32em] text-brand-off/45">
                Duration
              </dt>
              <dd className="mt-2 display text-3xl tracking-tight text-brand-off">
                {service.duration}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </motion.a>
  );
}

function ServiceCard({
  service,
  index,
  isActive,
  onToggle,
}: {
  service: (typeof services)[number];
  index: number;
  isActive: boolean;
  onToggle: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ duration: 0.7, ease: EASE, delay: index * 0.08 }}
      data-cursor="hover"
      className={cx(
        "group relative flex flex-col justify-between bg-brand-black p-8 text-left transition-all duration-500 ease-brand md:p-10",
        "hover:bg-brand-ink"
      )}
    >
      {/* Hover red hairline */}
      <span
        className={cx(
          "pointer-events-none absolute inset-x-0 top-0 h-px origin-left bg-brand-red transition-transform duration-700 ease-brand",
          isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
        )}
      />

      <div className="flex items-start justify-between gap-6">
        <div>
          <span className="text-[10px] uppercase tracking-[0.32em] text-brand-off/45">
            {String(index + 1).padStart(2, "0")}
          </span>
          <h3 className="mt-3 display text-3xl leading-tight text-brand-off lg:text-4xl">
            {service.name}
          </h3>
        </div>
        <motion.span
          animate={{ rotate: isActive ? 45 : 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="mt-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-brand-off/70 group-hover:border-brand-red group-hover:text-brand-red"
        >
          <Plus size={16} strokeWidth={1.4} />
        </motion.span>
      </div>

      <motion.div
        initial={false}
        animate={{ height: isActive ? "auto" : 0, opacity: isActive ? 1 : 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="overflow-hidden"
      >
        <p className="pt-6 text-[15px] leading-relaxed text-brand-off/70">
          {service.description}
        </p>
      </motion.div>

      <div className="mt-10 flex items-end justify-between gap-3 border-t border-white/[0.06] pt-5">
        <div>
          <div className="display text-2xl text-brand-off">{service.priceUSD}</div>
          <div className="text-[10px] uppercase tracking-[0.28em] text-brand-off/45">
            {service.priceLBP}
          </div>
        </div>
        <div className="text-[10px] uppercase tracking-[0.28em] text-brand-off/55">
          {service.duration}
        </div>
      </div>
    </motion.button>
  );
}
