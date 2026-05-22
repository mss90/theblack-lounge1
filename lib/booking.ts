import { z } from "zod";
import { services } from "@/lib/content";

// Shared zod schema — used by both the client form (for typing) and
// the server route (for validation). One source of truth.
export const bookingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s\-()]{6,}$/, "Enter a valid phone number")
    .max(40, "Phone too long"),
  service: z
    .string()
    .trim()
    .refine((v) => services.some((s) => s.name === v), "Unknown service"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .refine((v) => {
      // Reject past dates server-side too.
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const [y, m, d] = v.split("-").map(Number);
      const picked = new Date(y, m - 1, d);
      return picked.getTime() >= today.getTime();
    }, "Pick a future date"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Time must be HH:MM"),
  notes: z.string().trim().max(500, "Notes too long").optional().default(""),
  // Honeypot — bots fill any visible-looking field. Real users never do.
  // We deliberately ACCEPT any value here at the schema level so we don't
  // leak the gate via field-level validation errors. The route handler
  // silently 200s when this is non-empty.
  website: z.string().max(200).optional().default(""),
});

export type BookingPayload = z.infer<typeof bookingSchema>;
