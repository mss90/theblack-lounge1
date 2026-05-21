"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { MapPin, Clock, Phone, Check } from "lucide-react";
import { brand, services } from "@/lib/content";
import { EASE, viewportOnce } from "@/lib/motion";
import { MagneticButton } from "./MagneticButton";
import { cx } from "@/lib/utils";

type FormState = {
  name: string;
  phone: string;
  service: string;
  date: string;
  time: string;
  notes: string;
};

const initialForm: FormState = {
  name: "",
  phone: "",
  service: services[0]?.name ?? "",
  date: "",
  time: "",
  notes: "",
};

export function Location() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");

  const set = (k: keyof FormState, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) e.name = "Required";
    if (!/^[+\d\s\-()]{6,}$/.test(form.phone.trim())) e.phone = "Valid phone";
    if (!form.service) e.service = "Select a service";
    if (!form.date) e.date = "Pick a date";
    if (!form.time) e.time = "Pick a time";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus("submitting");
    // Simulated request — wire to a real endpoint (e.g. /api/booking) when ready.
    await new Promise((r) => setTimeout(r, 1100));
    setStatus("success");
    // Reset after a moment so the form is ready for another booking
    setTimeout(() => {
      setForm(initialForm);
      setStatus("idle");
    }, 4000);
  };

  // Build a Google Maps embed URL. No API key required for the basic embed.
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(brand.mapsQuery)}&output=embed`;

  return (
    <section id="visit" className="section relative bg-brand-ink">
      <div className="bbl-container">
        <div className="mb-14 flex items-end justify-between gap-6">
          <div>
            <span className="eyebrow">Visit / Book</span>
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.9, ease: EASE }}
              className="mt-6 display text-[clamp(2.5rem,6vw,5.5rem)] leading-[1.02] tracking-tightest"
            >
              Reserve your <span className="italic text-brand-off/85">chair.</span>
            </motion.h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Map + address column */}
          <div className="lg:col-span-6">
            <div className="map-dark relative aspect-[5/4] w-full overflow-hidden bg-brand-black md:aspect-[4/3]">
              <iframe
                title="The Black Barber Lounge — map"
                src={mapSrc}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              {/* Custom red marker overlay (visual flourish on top of the embedded map) */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <span className="block h-10 w-10 animate-ping rounded-full bg-brand-red/20" />
                <span className="absolute left-1/2 top-1/2 block h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand-off bg-brand-red shadow-[0_0_20px_rgba(200,16,46,0.6)]" />
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6">
              <InfoRow icon={<MapPin size={16} strokeWidth={1.5} />} label="Address">
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(brand.mapsQuery)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-brand-red"
                >
                  {brand.address}
                </a>
              </InfoRow>
              <InfoRow icon={<Phone size={16} strokeWidth={1.5} />} label="Reservations">
                <a href={`tel:${brand.phoneTel}`} className="hover:text-brand-red">
                  {brand.phone}
                </a>
              </InfoRow>
              <InfoRow icon={<Clock size={16} strokeWidth={1.5} />} label="Hours">
                <ul className="space-y-1">
                  {brand.hours.map((h) => (
                    <li key={h.day} className="flex items-center justify-between gap-6">
                      <span>{h.day}</span>
                      <span className="text-brand-off/70">{h.time}</span>
                    </li>
                  ))}
                </ul>
              </InfoRow>
            </div>
          </div>

          {/* Form column */}
          <div className="lg:col-span-6">
            <div className="relative border border-white/[0.06] bg-brand-black p-8 md:p-10">
              <AnimatePresence mode="wait">
                {status === "success" ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.7, ease: EASE }}
                    className="flex min-h-[480px] flex-col items-center justify-center text-center"
                  >
                    <motion.div
                      initial={{ scale: 0, rotate: -20 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
                      className="flex h-20 w-20 items-center justify-center rounded-full border border-brand-red text-brand-red"
                    >
                      <Check size={32} strokeWidth={1.5} />
                    </motion.div>
                    <h3 className="mt-8 display text-4xl tracking-tightest">
                      Your chair is held.
                    </h3>
                    <p className="mt-3 max-w-sm text-brand-off/65">
                      We&apos;ll confirm by WhatsApp or call. See you in the lounge.
                    </p>
                    <span className="mt-8 inline-block h-px w-16 bg-brand-red" />
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={onSubmit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    className="space-y-5"
                    noValidate
                  >
                    <Field
                      label="Your name"
                      error={errors.name}
                      input={
                        <input
                          value={form.name}
                          onChange={(e) => set("name", e.target.value)}
                          autoComplete="name"
                          className="form-input"
                          placeholder="Karim Haddad"
                        />
                      }
                    />
                    <Field
                      label="Phone"
                      error={errors.phone}
                      input={
                        <input
                          value={form.phone}
                          onChange={(e) => set("phone", e.target.value)}
                          autoComplete="tel"
                          inputMode="tel"
                          className="form-input"
                          placeholder="+961 70 000 000"
                        />
                      }
                    />
                    <Field
                      label="Service"
                      error={errors.service}
                      input={
                        <select
                          value={form.service}
                          onChange={(e) => set("service", e.target.value)}
                          className="form-input appearance-none pr-10 bg-no-repeat"
                          style={{
                            backgroundImage:
                              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='%23F5F1EA' d='M0 0l5 6 5-6z'/></svg>\")",
                            backgroundPosition: "right 1rem center",
                          }}
                        >
                          {services.map((s) => (
                            <option key={s.name} value={s.name} className="bg-brand-black">
                              {s.name} — {s.priceUSD}
                            </option>
                          ))}
                        </select>
                      }
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <Field
                        label="Date"
                        error={errors.date}
                        input={
                          <input
                            type="date"
                            value={form.date}
                            onChange={(e) => set("date", e.target.value)}
                            className="form-input"
                          />
                        }
                      />
                      <Field
                        label="Time"
                        error={errors.time}
                        input={
                          <input
                            type="time"
                            value={form.time}
                            onChange={(e) => set("time", e.target.value)}
                            className="form-input"
                          />
                        }
                      />
                    </div>
                    <Field
                      label="Notes (optional)"
                      input={
                        <textarea
                          value={form.notes}
                          onChange={(e) => set("notes", e.target.value)}
                          rows={3}
                          className="form-input resize-none"
                          placeholder="Anything we should know?"
                        />
                      }
                    />

                    <div className="pt-2">
                      <MagneticButton
                        asButton
                        type="submit"
                        onClick={() => {}}
                      >
                        {status === "submitting" ? "Holding your chair…" : "Confirm Booking"}
                      </MagneticButton>
                      <p className="mt-4 text-[11px] uppercase tracking-[0.28em] text-brand-off/50">
                        Or call us directly · {brand.phone}
                      </p>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .form-input {
          width: 100%;
          background: transparent;
          border: 0;
          border-bottom: 1px solid rgba(245, 241, 234, 0.18);
          padding: 0.7rem 0;
          color: var(--brand-off);
          font-size: 0.95rem;
          outline: none;
          transition: border-color 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .form-input:focus {
          border-color: var(--brand-red);
        }
        .form-input::placeholder {
          color: rgba(245, 241, 234, 0.3);
        }
      `}</style>
    </section>
  );
}

function InfoRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[20px_1fr] gap-4">
      <span className="mt-0.5 text-brand-red">{icon}</span>
      <div>
        <div className="text-[10px] uppercase tracking-[0.32em] text-brand-off/45">{label}</div>
        <div className="mt-1 text-sm leading-relaxed text-brand-off/90">{children}</div>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  input,
}: {
  label: string;
  error?: string;
  input: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-brand-off/55">
        <span>{label}</span>
        {error && <span className="text-brand-red">{error}</span>}
      </span>
      <span className={cx("mt-1.5 block", error && "shake")}>{input}</span>
      <style jsx>{`
        .shake {
          animation: shake 0.45s cubic-bezier(0.36, 0.07, 0.19, 0.97);
        }
        @keyframes shake {
          10%, 90% { transform: translateX(-1px); }
          20%, 80% { transform: translateX(2px); }
          30%, 50%, 70% { transform: translateX(-3px); }
          40%, 60% { transform: translateX(3px); }
        }
      `}</style>
    </label>
  );
}
