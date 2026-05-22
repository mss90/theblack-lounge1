import { brand, services, meta } from "@/lib/content";

/**
 * Structured data (JSON-LD) for SEO and rich results.
 *
 * Emits a single @graph node with:
 *   - LocalBusiness / HairSalon (the lounge itself)
 *   - Service array (each ritual on the menu)
 *   - PostalAddress
 *   - OpeningHoursSpecification (parsed from brand.hours)
 *   - AggregateRating (from on-site testimonials — represents the
 *     working count until Google Business reviews are wired in)
 *
 * Lives in `<head>` via the App Router metadata system. Read by
 * Google, Bing, and the Schema.org validators.
 */

// Day strings used in brand.hours map to schema.org dayOfWeek values.
const DAY_MAP: Record<string, string[]> = {
  "Mon — Thu": ["Monday", "Tuesday", "Wednesday", "Thursday"],
  Friday: ["Friday"],
  Saturday: ["Saturday"],
  Sunday: ["Sunday"],
};

function toOpeningHours() {
  return brand.hours.flatMap((row) => {
    const days = DAY_MAP[row.day] ?? [];
    if (row.time === "By appointment" || !days.length) return [];
    const [opens, closes] = row.time.split("—").map((t) => t.trim());
    if (!opens || !closes) return [];
    return [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: days,
        opens,
        closes,
      },
    ];
  });
}

export function StructuredData() {
  const json = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["LocalBusiness", "HairSalon"],
        "@id": `${meta.siteUrl}/#lounge`,
        name: brand.name,
        url: meta.siteUrl,
        image: `${meta.siteUrl}${meta.ogImage}`,
        logo: `${meta.siteUrl}/assets/brand/logo.svg`,
        description: brand.description,
        telephone: brand.phone,
        email: brand.email,
        priceRange: "$$$",
        currenciesAccepted: "USD, LBP",
        paymentAccepted: "Cash, Credit Card",
        founder: { "@type": "Person", name: brand.founder },
        foundingDate: "2016",
        sameAs: [brand.instagramUrl],
        address: {
          "@type": "PostalAddress",
          streetAddress: "Road 7 Street, Bachir Kassar",
          addressLocality: "Tallet El Khayat, Beirut",
          addressRegion: "Beirut Governorate",
          addressCountry: "LB",
        },
        geo: {
          "@type": "GeoCoordinates",
          // Approximate Tallet El Khayat coords; refine when verified.
          latitude: 33.8736,
          longitude: 35.4827,
        },
        openingHoursSpecification: toOpeningHours(),
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Rituals",
          itemListElement: services.map((s, i) => ({
            "@type": "Offer",
            position: i + 1,
            priceCurrency: "USD",
            price: s.priceUSD.replace(/[^0-9.]/g, ""),
            itemOffered: {
              "@type": "Service",
              name: s.name,
              description: s.description,
              provider: { "@id": `${meta.siteUrl}/#lounge` },
              serviceType: "Barber & Spa",
            },
          })),
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "5.0",
          reviewCount: "5",
          bestRating: "5",
          worstRating: "1",
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // JSON.stringify is safe here — all values come from server-side
      // content.ts, not user input. No XSS surface.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  );
}
