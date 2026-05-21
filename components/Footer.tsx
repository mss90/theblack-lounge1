"use client";

import { Instagram, MapPin, MessageCircle } from "lucide-react";
import { brand } from "@/lib/content";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="relative border-t border-white/[0.06] bg-brand-black">
      <div className="bbl-container py-16 md:py-24">
        {/* Big tagline echo */}
        <p className="display text-[clamp(2rem,7vw,6.5rem)] leading-[1] tracking-tightest text-brand-off">
          Not a hobby. <span className="italic text-brand-off/80">A lifestyle.</span>
        </p>

        <div className="mt-14 grid grid-cols-2 gap-10 md:grid-cols-12">
          <div className="col-span-2 md:col-span-4">
            <Logo variant="stacked" size="md" showFounder />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-brand-off/55">
              {brand.description}
            </p>
          </div>

          <div className="md:col-span-3">
            <div className="text-[10px] uppercase tracking-[0.32em] text-brand-off/45">
              Visit
            </div>
            <p className="mt-4 text-sm leading-relaxed text-brand-off/80">
              {brand.address}
            </p>
          </div>

          <div className="md:col-span-2">
            <div className="text-[10px] uppercase tracking-[0.32em] text-brand-off/45">
              Contact
            </div>
            <a
              href={`tel:${brand.phoneTel}`}
              className="mt-4 block text-sm text-brand-off/80 hover:text-brand-red"
            >
              {brand.phone}
            </a>
            <a
              href={`mailto:${brand.email}`}
              className="mt-1 block text-sm text-brand-off/80 hover:text-brand-red"
            >
              {brand.email}
            </a>
          </div>

          <div className="md:col-span-3">
            <div className="text-[10px] uppercase tracking-[0.32em] text-brand-off/45">
              Social
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <a
                href={brand.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-3 text-sm text-brand-off/80 hover:text-brand-red"
              >
                <Instagram size={15} strokeWidth={1.5} />
                @{brand.instagramHandle}
              </a>
              <a
                href={`https://wa.me/${brand.whatsapp.replace(/[^\d]/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-3 text-sm text-brand-off/80 hover:text-brand-red"
              >
                <MessageCircle size={15} strokeWidth={1.5} />
                WhatsApp
              </a>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(brand.mapsQuery)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-3 text-sm text-brand-off/80 hover:text-brand-red"
              >
                <MapPin size={15} strokeWidth={1.5} />
                Google Maps
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-white/[0.06] pt-8 text-[11px] uppercase tracking-[0.28em] text-brand-off/40 md:flex-row md:items-center">
          <span>© {new Date().getFullYear()} The Black Barber Lounge · {brand.city}</span>
          <span>{brand.craftedBy}</span>
        </div>
      </div>
    </footer>
  );
}
