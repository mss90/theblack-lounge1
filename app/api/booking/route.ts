import { NextResponse } from "next/server";
import { bookingSchema } from "@/lib/booking";
import { rateLimit, clientIp } from "@/lib/rate-limit";

// This route is dynamic — never pre-render or cache the response.
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * POST /api/booking
 *
 * Validates the booking payload against bookingSchema, rate-limits per IP,
 * and (when wired) hands off to the configured email provider.
 *
 * Current behaviour: validate → rate-limit → log → 200 OK. The email
 * send is stubbed below — drop in your provider (Resend, SendGrid,
 * Postmark, AWS SES) in the marked block.
 */
export async function POST(req: Request) {
  // 5 bookings per minute per IP — well above any human flow, well below
  // any spam burst.
  const ip = clientIp(req);
  const rl = rateLimit(`booking:${ip}`, { capacity: 5, refillPerSecond: 5 / 60 });
  if (!rl.success) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Try again shortly." },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil((rl.reset - Date.now()) / 1000)),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Validation failed",
        // Surface zod issues as { fieldName: "message" } so the client
        // can paint per-field error states without doing its own parsing.
        fieldErrors: Object.fromEntries(
          parsed.error.issues.map((issue) => [
            issue.path.join(".") || "_root",
            issue.message,
          ])
        ),
      },
      { status: 422 }
    );
  }

  // Honeypot triggered — silently accept so bots don't learn the gate.
  if (parsed.data.website && parsed.data.website.length > 0) {
    return NextResponse.json({ ok: true, queued: false });
  }

  // ----- TODO: wire to an email provider -----
  // Example (Resend):
  //   import { Resend } from "resend";
  //   const resend = new Resend(process.env.RESEND_API_KEY);
  //   await resend.emails.send({ ... }); // owner + client
  //
  // For now we log to stdout so Vercel/CloudWatch captures it.
  console.log("[booking] received", {
    ...parsed.data,
    ip,
    at: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true, queued: true }, { status: 200 });
}
