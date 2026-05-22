# Stack

This file is the source of truth for what runs the site, what's stubbed,
and what needs an external account before it can ship. Each layer below
maps to one of the 13 boxes in the project plan.

The site is a marketing site with one transactional flow (booking). The
stack is deliberately lean. Anything below marked "Deferred" is not
necessary for launch — it's there to make the production-shape obvious.

---

## 1. Frontend

- **Framework**: Next.js 14 (App Router), React 18, TypeScript strict
- **Styling**: Tailwind CSS with brand tokens in [`lib/theme.ts`](lib/theme.ts) → CSS vars in [`app/globals.css`](app/globals.css)
- **Motion**: Framer Motion + Lenis (smooth scroll). GSAP+ScrollTrigger is *not* installed yet — see deferred items in the brief.
- **Type pair**: Cormorant Garamond (display) + Inter (UI), loaded via `next/font/google` with `display: swap`.
- **Images**: `next/image` with AVIF/WebP. The cinematic AI photos in `/public/assets/images` were generated once via Pollinations.ai and committed — the generator is no longer in the live path.

## 2. APIs & Backend Logic

- **Route**: [`app/api/booking/route.ts`](app/api/booking/route.ts) — POST handler, validates with the shared zod schema in [`lib/booking.ts`](lib/booking.ts), rate-limited, currently logs to stdout.
- **Validation**: zod schema is shared between client + server.
- **Honeypot**: hidden `website` field. If non-empty, server silently 200s without doing anything (denies bots the signal that the gate exists).

**Deferred**:
- Real email send. Wire `RESEND_API_KEY` in `.env` and uncomment the Resend block in [`app/api/booking/route.ts`](app/api/booking/route.ts).
- Persistence — see Database layer below.

## 3. Database & Storage

**State**: None. Bookings are not persisted; the API logs and returns 200.

**When to add**: as soon as the lounge wants a calendar view, no-show stats, or wants to prevent double-booking. Until then, email + the booker's `.ics` download (in [`components/Location.tsx`](components/Location.tsx)) is enough.

**Recommended provider**: Supabase (Postgres + Auth + Storage in one bill) or Neon (Postgres serverless). For Lebanese hosting, both have EU regions close enough for sub-200ms.

**Schema sketch when wired**:

```sql
create table bookings (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  phone        text not null,
  service      text not null,
  starts_at    timestamptz not null,
  notes        text,
  status       text not null default 'pending', -- pending|confirmed|cancelled|no_show
  created_at   timestamptz not null default now()
);
create index bookings_starts_at on bookings (starts_at);
```

## 4. Auth & Permissions

**State**: None.

**When to add**: only when there's a booking admin page or member accounts. Public site has nothing to gate.

**Recommended**: NextAuth.js v5 (Auth.js) with magic-link email — zero password surface, simpler than OAuth for an admin of one.

**RLS**: when on Supabase, default-deny everything except the booking insert from the anon role, and full read/update for the admin role.

## 5. Hosting & Deployment

**State**: Local only. No remote yet.

**Recommended**: Vercel.
- Native Next 14 support, no `vercel.json` needed.
- Image optimisation included.
- Edge network covers the MENA region acceptably.
- Free tier handles this site's traffic.

**Steps to ship** (deferred — need a Vercel account):
1. `git init && git add . && git commit -m "Initial commit"`
2. `git remote add origin git@github.com:<owner>/theblack.git && git push -u origin main`
3. Import on vercel.com → connect repo → add env vars from [`.env.example`](.env.example) → Deploy
4. Bind `theblackbarberlounge.com` to the project; add DNS records Vercel provides

## 6. Cloud & Compute

**State**: Same as Hosting — Vercel serverless functions cover the `/api/booking` route. No always-on VMs needed.

**Cold-start budget**: the route handler is ~6 KB of code + zod (~12 KB gzipped). Cold-start on Vercel hot region is ~150ms.

## 7. CI/CD & Version Control

- **Repo**: Single-commit so far. Push to a real remote when ready.
- **CI**: [`.github/workflows/ci.yml`](.github/workflows/ci.yml) — typecheck, lint with zero-warning gate, full build. Runs on push to `main` and on PR.

**Deferred**:
- CD to Vercel — Vercel's GitHub app handles this automatically once the repo is connected; no workflow change needed.
- Branch protection rules (require CI green + 1 review) — configure in GitHub repo settings once the project lives there.

## 8. Security & RLS

- **CSP**: locked down in [`next.config.js`](next.config.js). Notable concessions: `'unsafe-inline'` on styles + scripts (required by Next 14's streaming + styled-jsx).
- **HSTS**: `max-age=2 years; includeSubDomains; preload`.
- **Frame protection**: `X-Frame-Options: DENY` + `frame-ancestors 'none'`.
- **Permissions-Policy**: denies camera, mic, geolocation, FLoC.
- **Honeypot**: in the booking form.
- **RLS**: not applicable until a DB exists.

**Deferred audit before launch**:
- CSP report-uri (so violations don't go to noise — needs a report-collector endpoint)
- Tightening CSP to drop `'unsafe-inline'` on scripts once Next 14 supports nonces in the App Router streaming path (tracking: [vercel/next.js#46315](https://github.com/vercel/next.js/issues/46315))

## 9. Rate Limiting

- **Implementation**: [`lib/rate-limit.ts`](lib/rate-limit.ts) — in-memory per-IP token bucket. 5 tokens, refilling 5/min.
- **Applied to**: `/api/booking` POST.
- **Behaviour**: 429 with `Retry-After` and `X-RateLimit-Remaining: 0` when the bucket is empty.

**Deferred for multi-instance**: replace the `Map` with Upstash Redis. The function signature in `lib/rate-limit.ts` mirrors `@upstash/ratelimit` so this is a one-file swap.

## 10. Caching & CDN

- **Static assets** (`/assets/**`): `Cache-Control: public, max-age=31536000, immutable` via `next.config.js`. Safe because asset filenames change when content changes.
- **Next static** (`/_next/static/**`): Next handles immutable caching itself.
- **HTML**: dynamic at request-time today (no `revalidate`). Add `export const revalidate = 3600` to [`app/page.tsx`](app/page.tsx) once content is CMS-driven, so Vercel ISR caches it for an hour.
- **API**: `Cache-Control: no-store` on `/api/booking`.

**Deferred**: tune `revalidate` per route when the CMS layer ships.

## 11. Load Balancing & Scaling

Vercel handles this transparently — no config. The marketing site itself scales horizontally to as many edge regions as the plan covers. The booking API is one serverless function that auto-scales.

When/if a real DB is added: pool with the provider's pooler endpoint, not the direct one, so we don't exhaust connections from cold serverless invocations.

## 12. Error Tracking & Logs

- **In-app**:
  - [`app/error.tsx`](app/error.tsx) — per-route error boundary, on-brand fallback, "Try again" + "Back to lounge".
  - [`app/global-error.tsx`](app/global-error.tsx) — root-level boundary, renders its own `<html>` (no Tailwind, in case the layout itself blew up).
  - [`app/not-found.tsx`](app/not-found.tsx) — on-brand 404.
- **Server logs**: API logs to stdout → captured by Vercel.

**Deferred**: Sentry. Add `@sentry/nextjs`, set `SENTRY_DSN` in env, and the existing `console.error` calls in the error boundaries become real captures.

## 13. Availability & Recovery

**Public site**: stateless. Vercel's SLA + image optimisation cache covers availability for a static marketing site.

**Booking flow**: until a DB exists, the only state is whatever email/log we ship out per request. Loss tolerance is one request. Once a DB is wired, configure point-in-time recovery (Supabase: included on paid; Neon: included by default for 7 days on free).

---

## What needs your input before ship

These are blocked on real-world decisions, not code:

1. **Provider account creation** — Vercel, Resend (email), and optionally Supabase (DB) and Sentry (errors).
2. **Domain & DNS** — point `theblackbarberlounge.com` at Vercel.
3. **Google Business Profile** — make sure the listed address/hours/phone match [`lib/content.ts`](lib/content.ts) exactly (NAP consistency).
4. **WhatsApp Business number** — currently `+9611000000` (placeholder) in [`lib/content.ts`](lib/content.ts). Replace with the real number so the deep link works.
5. **Owner email** for booking confirmations.
