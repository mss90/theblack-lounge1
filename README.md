# The Black Barber Lounge — Beirut

> Barbershop is not a hobby. It's a lifestyle.

A premium, conversion-focused marketing site for **The Black Barber Lounge**, a barbershop in Tallet El Khayat, Beirut. Built as a high-end sales deliverable: cinematic motion, magnetic CTAs, custom cursor, smooth scroll, and a strict black/off-white palette with a single brand red accent.

---

## Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** with custom brand tokens
- **Framer Motion** for all motion / reveals / horizontal scroll
- **Lenis** for buttery smooth scrolling
- **next/image** for image optimization with AVIF/WebP
- **Lucide** icons
- Deploy-ready for **Vercel**

---

## Run it locally

```bash
# 1. Install
npm install

# 2. Dev server
npm run dev

# 3. Open
# http://localhost:3000
```

Production build / preview:

```bash
npm run build
npm run start
```

---

## Project layout

```
app/
  layout.tsx        ← <html>, fonts, OG/Twitter meta, Providers
  page.tsx          ← composes all sections in order
  globals.css       ← Tailwind base + brand utilities, film grain, cursor
  icon.svg          ← favicon (BBL monogram in brand red)
components/
  Providers.tsx     ← mounts smooth scroll, page loader, cursor, film grain
  SmoothScroll.tsx  ← Lenis wrapper (respects prefers-reduced-motion)
  PageLoader.tsx    ← black overlay with vertical wipe (1.2s)
  CustomCursor.tsx  ← red-dot cursor that expands over interactives
  FilmGrain.tsx     ← fixed SVG-noise overlay
  MagneticButton.tsx← cursor-following CTA
  SafeImage.tsx     ← next/image with on-brand fallback when files are missing
  Nav.tsx           ← sticky transparent → blurred dark + section indicator
  Hero.tsx          ← Ken Burns + staggered headline + parallax
  About.tsx         ← split image + line-by-line reveal manifesto
  Services.tsx      ← 6 expandable cards with red hairline border
  Gallery.tsx       ← CSS-column masonry + infinite marquee + lightbox (keyboard nav)
  Experience.tsx    ← horizontal pinned scroll (4 chapters)
  Team.tsx          ← portrait cards, hover swaps to action shot
  Testimonials.tsx  ← auto-advancing carousel, oversized red quote mark
  Instagram.tsx     ← 3x3 grid + "13.2K already follow" CTA
  Location.tsx      ← embedded map + booking form with validation & success state
  Footer.tsx        ← logo, tagline echo, socials, copyright
lib/
  theme.ts          ← brand tokens (THIS IS WHERE THE RED LIVES)
  content.ts        ← ALL site copy / services / team / testimonials / hours
  motion.ts         ← shared easing + reveal variants
  utils.ts          ← cx() + prefersReducedMotion()
public/
  assets/
    brand/
      logo.svg      ← replace with the client's actual logo
      monogram.svg
    images/         ← drop the real photography here (see "Replacing images")
```

---

## How the owner edits content

Everything customer-facing lives in **`lib/content.ts`** as typed constants:

- `brand`              — name, tagline, address, phone, hours, Instagram handle/followers
- `services[]`         — name, description, USD price, LBP price, duration
- `team[]`             — name, role, Instagram handle, portrait & action image paths
- `testimonials[]`     — name, rating, quote, service context
- `experienceChapters[]` — the 4 horizontal-scroll chapters
- `galleryImages[]`    — 12 paths; replace files in `public/assets/images/`
- `instagramImages[]`  — 9 paths for the IG grid
- `meta`               — page title, description, OG image

No code-touching required to update prices or staff.

---

## Replacing the placeholder images

Drop your JPGs into `public/assets/images/` using these exact names:

| Slot                   | Path                                          |
|------------------------|-----------------------------------------------|
| Hero                   | `hero.jpg`                                    |
| About portrait         | `about.jpg`                                   |
| Gallery 1–12           | `gallery-1.jpg` … `gallery-12.jpg`            |
| Marquee row            | `marquee-1.jpg` … `marquee-8.jpg`             |
| Experience chapters    | `experience-1.jpg` … `experience-4.jpg`       |
| Team portraits         | `team-1.jpg` … `team-4.jpg`                   |
| Team hover (action)    | `team-1-action.jpg` … `team-4-action.jpg`     |
| Instagram grid         | `ig-1.jpg` … `ig-9.jpg`                       |

**No file at the path?** The `SafeImage` component renders a tasteful dark gradient placeholder with a thin red accent — the site looks finished even with zero photos.

Recommended sizes (any ratio works, these are sweet spots):
- Hero: 2400×1500
- Gallery / Experience / Team: 1600×2000 (portrait) or 1600×1200 (landscape)
- Instagram tiles: 1080×1080

---

## Changing the brand red

The brand red is a single token. To switch to the exact red from the owner's logo:

1. Open `lib/theme.ts`
2. Replace `colors.red` (currently `#C8102E`) with the exact hex
3. Optionally adjust `colors.redDeep` for the hover/pressed state
4. Save — the site updates everywhere: CTAs, hairlines, "Experience" numerals, quote marks, nav indicator, cursor, favicon path, map pin, etc.

The token is also exposed to Tailwind as `text-brand-red`, `bg-brand-red`, `border-brand-red`.

---

## Replacing the logo

Replace `public/assets/brand/logo.svg` with the owner's actual logo (keep dimensions ≈ 320×120 for best fit). The header references this file directly.

---

## Booking form

The form in the "Visit" section is fully validated client-side and shows a success animation on submit. It is **not yet wired to a backend** — by design, so the owner picks how leads arrive (email, Notion, Airtable, a CRM, etc.).

To connect a real endpoint, edit `components/Location.tsx`:

```tsx
// Replace the simulated request:
await new Promise((r) => setTimeout(r, 1100));

// With your real call:
await fetch("/api/booking", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(form),
});
```

---

## Bilingual readiness (English + Arabic)

The structure is set up to add Arabic later without rewrites:

1. `<html dir="ltr">` is set in `app/layout.tsx` — flip to `"rtl"` for the Arabic locale
2. Tailwind classes used for spacing are LTR-symmetric (no `pr-only` traps)
3. Copy lives in `lib/content.ts` — duplicate to `content.ar.ts`, translate, and select per locale
4. `next.config.js` has a commented-out i18n block ready to enable
5. Add an `[locale]` segment under `app/` when you're ready to ship Arabic

---

## Performance

- Hero image is preloaded via `<link rel="preload">` in the root layout
- All below-the-fold images use `next/image` lazy loading
- Framer Motion + Lucide are package-optimized via `experimental.optimizePackageImports`
- Lenis disables itself for users with `prefers-reduced-motion: reduce`
- All heavy animations (parallax, grain, cursor) respect reduced motion
- Tailwind purges unused styles in production
- Target: **Lighthouse 95+** across Performance / Accessibility / Best Practices / SEO

---

## Animation system

All site motion uses one of two shared easings (defined in `lib/theme.ts → motion.ease`):

- `[0.22, 1, 0.36, 1]` — signature ease (reveals, parallax, hover lifts)
- `[0.4, 0, 0.2, 1]` — snappy ease (micro-interactions)

Reveal variants live in `lib/motion.ts`: `fadeUp`, `fadeIn`, `stagger()`, `lineReveal`.

If you add new sections, import these — don't invent new easings.

---

## Deploying to Vercel

1. Push this repo to GitHub
2. On Vercel: "New Project" → import the repo → defaults are correct
3. (Optional) Add a custom domain
4. Done — the site is live

---

## Credits

Site built as a pitch deliverable. Credit line lives in `lib/content.ts → brand.craftedBy`. Edit before showing the client.
