/** @type {import('next').NextConfig} */

// Content-Security-Policy.
// - 'unsafe-inline' on styles is required by Next.js + styled-jsx + Tailwind
//   font-face injection; CSS nonces are not yet wired through.
// - 'unsafe-inline' on scripts in dev is required by Next dev-overlay; in prod
//   we still need it for the inline streaming script Next emits (Next 14
//   does not currently sign that script).
// - Google Maps embed is allowed for the Visit section. Pollinations is NOT
//   allowed — we removed the AI-image generator at the user's request.
const csp = [
  "default-src 'self'",
  "img-src 'self' data: blob:",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src https://www.google.com https://maps.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Write build output outside the OneDrive-synced folder when the env var
  // is set — sidesteps Windows + OneDrive file locks on `.next/trace`.
  // `NEXT_DIST_DIR=C:/tmp/the-black-build npm run build`
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  images: {
    // We use local placeholder SVGs as fallbacks until real photography is provided.
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    formats: ["image/avif", "image/webp"],
  },
  // Bilingual-ready scaffold. Routing is single-locale for now; flip these on
  // and add an [locale] segment when Arabic copy is ready.
  // i18n: { locales: ["en", "ar"], defaultLocale: "en" },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  async headers() {
    return [
      {
        // Security headers on every route.
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // Long-cache hashed static assets. Next handles its own /_next/static
        // immutable caching; this covers the public/assets tree.
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        // The booking API must never be cached.
        source: "/api/booking",
        headers: [
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
