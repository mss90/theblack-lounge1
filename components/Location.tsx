"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { MapPin, Clock, Phone, Check, MessageCircle, CalendarPlus } from "lucide-react";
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
  /** Honeypot — must stay empty. Off-screen, no autofill, not in tab order. */
  website: string;
};

const initialForm: FormState = {
  name: "",
  phone: "",
  service: services[0]?.name ?? "",
  date: "",
  time: "",
  notes: "",
  website: "",
};

// Mock availability JSON. The shape is realistic (weekday → list of
// "HH:MM" slots) so it can be replaced with a fetch() to a real
// scheduling endpoint without changing component code.
//
// Weekday indices: 0 Sun, 1 Mon, 2 Tue, 3 Wed, 4 Thu, 5 Fri, 6 Sat.
const AVAILABILITY: Record<number, string[]> = {
  0: [], // Sunday: by appointment only — no slot list
  1: ["10:00", "11:00", "12:30", "14:00", "15:30", "17:00", "18:30", "20:00"],
  2: ["10:00", "11:00", "12:30", "14:00", "15:30", "17:00", "18:30", "20:00"],
  3: ["10:00", "11:00", "12:30", "14:00", "15:30", "17:00", "18:30", "20:00"],
  4: ["10:00", "11:00", "12:30", "14:00", "15:30", "17:00", "18:30", "20:00"],
  5: ["10:00", "11:30", "13:00", "14:30", "16:00", "17:30", "19:00", "20:30"],
  6: ["09:00", "10:30", "12:00", "13:30", "15:00", "16:30", "18:00", "19:30", "21:00"],
};

function todayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function slotsFor(dateIso: string): string[] {
  if (!dateIso) return [];
  // The Date constructor on "YYYY-MM-DD" is treated as UTC midnight in
  // most engines. Using local-time fields here so the weekday matches
  // the user's calendar.
  const [y, m, d] = dateIso.split("-").map((n) => Number(n));
  if (!y || !m || !d) return [];
  const date = new Date(y, m - 1, d);
  return AVAILABILITY[date.getDay()] ?? [];
}

// Build a downloadable .ics file for the confirmed booking.
function buildIcs(form: FormState): string {
  const [y, m, d] = form.date.split("-").map((n) => Number(n));
  const [hh, mm] = form.time.split(":").map((n) => Number(n));
  const start = new Date(y, m - 1, d, hh, mm);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const fmt = (dt: Date) =>
    `${dt.getFullYear()}${String(dt.getMonth() + 1).padStart(2, "0")}${String(dt.getDate()).padStart(2, "0")}T${String(dt.getHours()).padStart(2, "0")}${String(dt.getMinutes()).padStart(2, "0")}00`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//The Black Barber Lounge//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@theblackbarberlounge.com`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${form.service} — The Black Barber Lounge`,
    `LOCATION:${brand.address}`,
    `DESCRIPTION:Booking for ${form.name}. ${form.notes ?? ""}`.trim(),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function downloadIcs(form: FormState) {
  const blob = new Blob([buildIcs(form)], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `the-black-${form.date}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function whatsappLink(form: FormState): string {
  const number = brand.whatsapp.replace(/[^\d]/g, "");
  const lines = [
    `Hi The Black,`,
    ``,
    `I'd like to reserve a chair:`,
    `· Service: ${form.service}`,
    form.date && `· Date: ${form.date}`,
    form.time && `· Time: ${form.time}`,
    form.name && `· Name: ${form.name}`,
    form.notes && `· Notes: ${form.notes}`,
  ].filter(Boolean);
  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${number}?text=${text}`;
}

export function Location() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);

  const today = useMemo(() => todayIso(), []);
  const availableSlots = useMemo(() => slotsFor(form.date), [form.date]);

  const set = (k: keyof FormState, v: string) => {
    setForm((f) => {
      const next = { ...f, [k]: v };
      // Clear time when date changes — the previous time may no longer be valid.
      if (k === "date") next.time = "";
      return next;
    });
    if (touched[k]) {
      // Live-revalidate as the user types, but only after the field
      // has been touched once (so we never show errors on first paint).
      validate({ ...form, [k]: v });
    }
  };

  const markTouched = (k: keyof FormState) => {
    setTouched((t) => ({ ...t, [k]: true }));
    validate(form);
  };

  const validate = (state: FormState = form): boolean => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!state.name.trim()) e.name = "Required";
    if (!/^[+\d\s\-()]{6,}$/.test(state.phone.trim())) e.phone = "Enter a valid phone";
    if (!state.service) e.service = "Select a service";
    if (!state.date) {
      e.date = "Pick a date";
    } else if (state.date < today) {
      e.date = "Pick a future date";
    }
    if (!state.time) {
      e.time = "Pick a time";
    } else if (state.date && !slotsFor(state.date).includes(state.time)) {
      e.time = "Slot unavailable";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Mark every field touched so any errors surface on a button-press submit.
    setTouched({
      name: true,
      phone: true,
      service: true,
      date: true,
      time: true,
      notes: true,
    });
    if (!validate()) return;
    setStatus("submitting");
    setServerError(null);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          fieldErrors?: Record<string, string>;
        };
        if (data.fieldErrors) {
          // Merge server-side field errors into local state.
          setErrors((cur) => ({ ...cur, ...data.fieldErrors }));
        }
        if (res.status === 429) {
          setServerError("Too many requests. Wait a moment, then try again.");
        } else {
          setServerError(data.error ?? "Something went wrong. Please try again.");
        }
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setServerError("Network error. Reserve by WhatsApp instead.");
      setStatus("error");
    }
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
              <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <span className="block h-10 w-10 animate-ping rounded-full bg-brand-red/20" />
                <span className="absolute left-1/2 top-1/2 block h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand-off bg-brand-red shadow-[0_0_20px_rgba(215,38,61,0.6)]" />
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
                    role="status"
                    aria-live="polite"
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
                      {form.service} on {form.date} at {form.time}. We&apos;ll
                      confirm by WhatsApp or call.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => downloadIcs(form)}
                        className="inline-flex items-center gap-2 border border-white/15 px-5 py-3 text-[11px] uppercase tracking-[0.28em] text-brand-off transition-colors hover:border-brand-red hover:text-brand-red"
                      >
                        <CalendarPlus size={14} strokeWidth={1.5} />
                        Add to Calendar
                      </button>
                      <a
                        href={whatsappLink(form)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 border border-brand-red bg-brand-red px-5 py-3 text-[11px] uppercase tracking-[0.28em] text-brand-off transition-colors hover:bg-brand-red-deep"
                      >
                        <MessageCircle size={14} strokeWidth={1.5} />
                        Confirm on WhatsApp
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setForm(initialForm);
                        setErrors({});
                        setTouched({});
                        setStatus("idle");
                      }}
                      className="mt-10 text-[10px] uppercase tracking-[0.32em] text-brand-off/55 hover:text-brand-red"
                    >
                      Book another chair
                    </button>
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
                    aria-label="Reserve a chair"
                  >
                    <Field
                      id="bk-name"
                      label="Your name"
                      error={touched.name ? errors.name : undefined}
                    >
                      <input
                        id="bk-name"
                        value={form.name}
                        onChange={(e) => set("name", e.target.value)}
                        onBlur={() => markTouched("name")}
                        autoComplete="name"
                        className="form-input"
                        placeholder="Karim Haddad"
                        aria-invalid={Boolean(touched.name && errors.name)}
                        aria-describedby={touched.name && errors.name ? "bk-name-err" : undefined}
                      />
                    </Field>
                    <Field
                      id="bk-phone"
                      label="Phone"
                      error={touched.phone ? errors.phone : undefined}
                    >
                      <input
                        id="bk-phone"
                        value={form.phone}
                        onChange={(e) => set("phone", e.target.value)}
                        onBlur={() => markTouched("phone")}
                        autoComplete="tel"
                        inputMode="tel"
                        className="form-input"
                        placeholder="+961 70 000 000"
                        aria-invalid={Boolean(touched.phone && errors.phone)}
                        aria-describedby={touched.phone && errors.phone ? "bk-phone-err" : undefined}
                      />
                    </Field>
                    <Field
                      id="bk-service"
                      label="Service"
                      error={touched.service ? errors.service : undefined}
                    >
                      <select
                        id="bk-service"
                        value={form.service}
                        onChange={(e) => set("service", e.target.value)}
                        onBlur={() => markTouched("service")}
                        className="form-input appearance-none pr-10 bg-no-repeat"
                        style={{
                          backgroundImage:
                            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='%23F4EFE6' d='M0 0l5 6 5-6z'/></svg>\")",
                          backgroundPosition: "right 1rem center",
                        }}
                      >
                        {services.map((s) => (
                          <option key={s.name} value={s.name} className="bg-brand-black">
                            {s.name} — {s.priceUSD}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <div className="grid grid-cols-2 gap-4">
                      <Field
                        id="bk-date"
                        label="Date"
                        error={touched.date ? errors.date : undefined}
                      >
                        <input
                          id="bk-date"
                          type="date"
                          value={form.date}
                          min={today}
                          onChange={(e) => set("date", e.target.value)}
                          onBlur={() => markTouched("date")}
                          className="form-input"
                          aria-invalid={Boolean(touched.date && errors.date)}
                        />
                      </Field>
                      <Field
                        id="bk-time"
                        label="Time"
                        error={touched.time ? errors.time : undefined}
                        hint={
                          form.date && !availableSlots.length
                            ? "By appointment only — message us"
                            : undefined
                        }
                      >
                        <select
                          id="bk-time"
                          value={form.time}
                          onChange={(e) => set("time", e.target.value)}
                          onBlur={() => markTouched("time")}
                          disabled={!form.date || !availableSlots.length}
                          className="form-input appearance-none pr-10 bg-no-repeat disabled:opacity-40"
                          style={{
                            backgroundImage:
                              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='%23F4EFE6' d='M0 0l5 6 5-6z'/></svg>\")",
                            backgroundPosition: "right 1rem center",
                          }}
                          aria-invalid={Boolean(touched.time && errors.time)}
                        >
                          <option value="" className="bg-brand-black">
                            {form.date ? "Choose a slot" : "Pick a date first"}
                          </option>
                          {availableSlots.map((slot) => (
                            <option key={slot} value={slot} className="bg-brand-black">
                              {slot}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </div>
                    <Field id="bk-notes" label="Notes (optional)">
                      <textarea
                        id="bk-notes"
                        value={form.notes}
                        onChange={(e) => set("notes", e.target.value)}
                        rows={3}
                        className="form-input resize-none"
                        placeholder="Anything we should know?"
                      />
                    </Field>

                    {/* Honeypot — off-screen, no tab order, not announced to AT. */}
                    <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-0 w-0 overflow-hidden">
                      <label htmlFor="bk-website">Website</label>
                      <input
                        id="bk-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={form.website}
                        onChange={(e) => set("website", e.target.value)}
                      />
                    </div>

                    {serverError && (
                      <div
                        role="alert"
                        aria-live="assertive"
                        className="border border-brand-red/60 bg-brand-red/10 px-4 py-3 text-[12px] uppercase tracking-[0.22em] text-brand-off"
                      >
                        {serverError}
                      </div>
                    )}

                    <div className="pt-2">
                      <MagneticButton
                        asButton
                        type="submit"
                        onClick={() => {}}
                      >
                        {status === "submitting" ? "Holding your chair…" : "Confirm Booking"}
                      </MagneticButton>
                      <div className="mt-5 flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-brand-off/55">
                        <span>Or reserve by</span>
                        <a
                          href={whatsappLink(form)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 border-b border-brand-red/60 pb-0.5 text-brand-off hover:text-brand-red"
                        >
                          <MessageCircle size={12} strokeWidth={1.6} />
                          WhatsApp
                        </a>
                        <span>·</span>
                        <a href={`tel:${brand.phoneTel}`} className="hover:text-brand-red">
                          {brand.phone}
                        </a>
                      </div>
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
          border-bottom: 1px solid rgba(244, 239, 230, 0.18);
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
          color: rgba(244, 239, 230, 0.3);
        }
        /* Native date/time pickers — invert the icon so it reads on dark. */
        .form-input::-webkit-calendar-picker-indicator {
          filter: invert(0.85);
          cursor: pointer;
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
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-brand-off/55">
        <span>{label}</span>
        {error && (
          <span id={`${id}-err`} className="text-brand-red">
            {error}
          </span>
        )}
        {!error && hint && <span className="text-brand-off/55">{hint}</span>}
      </span>
      <span className={cx("mt-1.5 block", error && "shake")}>{children}</span>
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
