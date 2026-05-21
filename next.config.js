/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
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
};

module.exports = nextConfig;
