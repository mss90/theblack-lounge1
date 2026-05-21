/**
 * THE BLACK BARBER LOUNGE — Site content.
 *
 * Every piece of customer-facing copy on the site lives in this file.
 * The owner (or any non-developer) can edit prices, names, hours, and
 * testimonials here without touching any component code.
 *
 * For Arabic localization later, copy this file to `content.ar.ts`,
 * translate values, and wire it into the layout via locale routing.
 */

export type Service = {
  name: string;
  description: string;
  /** Price as a string so you can format LBP/USD however you like. */
  priceUSD: string;
  priceLBP: string;
  duration: string;
};

export type Barber = {
  name: string;
  role: string;
  instagram: string;
  /** Two image paths — second is shown on hover. Drop in JPGs at these paths. */
  portrait: string;
  action: string;
};

export type Testimonial = {
  name: string;
  rating: 1 | 2 | 3 | 4 | 5;
  quote: string;
  /** Optional service tag shown under the name. */
  context?: string;
};

export type ExperienceChapter = {
  numeral: string;
  title: string;
  caption: string;
  image: string;
};

export const brand = {
  name: "The Black Barber Lounge & Spa",
  /** Shorter forms used in tight UI spots. */
  short: "The Black",
  monogram: "BLACK",
  /** Owner / founder — surfaced under the wordmark per the official logo. */
  founder: "Mohamad Taki",
  tagline: "Barbershop is not a hobby. It's a lifestyle.",
  taglineShort: "A lifestyle, not a hobby.",
  description:
    "A craft-driven barber lounge and spa in the heart of Beirut. Precision cuts, hot-towel shaves, and a room built for the modern gentleman.",
  city: "Beirut",
  country: "Lebanon",
  address: "Tallet El Khayat, Road 7 Street, Bachir Kassar, Beirut, Lebanon",
  /** Used for `geo:` deep-links + Google Maps embed query. */
  mapsQuery: "The Black Barber Lounge & Spa, Tallet El Khayat, Beirut, Lebanon",
  phone: "+961 1 000 000",
  phoneTel: "+9611000000",
  whatsapp: "+9611000000",
  email: "hello@theblackbarberlounge.com",
  instagramHandle: "theblackbarberlounge",
  instagramUrl: "https://instagram.com/theblackbarberlounge",
  instagramFollowers: "13.2K",
  hours: [
    { day: "Mon — Thu", time: "10:00 — 21:00" },
    { day: "Friday", time: "10:00 — 22:00" },
    { day: "Saturday", time: "09:00 — 22:00" },
    { day: "Sunday", time: "By appointment" },
  ],
  /** Edit to credit the studio / freelancer at the bottom of the site. */
  craftedBy: "Crafted by your studio name",
};

export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Gallery", href: "#gallery" },
  { label: "Stills", href: "#stills" },
  { label: "Experience", href: "#experience" },
  { label: "Team", href: "#team" },
  { label: "Visit", href: "#visit" },
] as const;

export const heroCopy = {
  eyebrow: "Beirut · Tallet El Khayat",
  headlineWords: [
    "Barbershop",
    "is",
    "not",
    "a",
    "hobby.",
    "It's",
    "a",
    "lifestyle.",
  ],
  sub: "A members-grade grooming lounge for men who treat their look as a discipline.",
  primaryCta: { label: "Book Your Chair", href: "#visit" },
  secondaryCta: { label: "Explore the Lounge", href: "#about" },
};

export const aboutCopy = {
  eyebrow: "The Lounge",
  heading: "A sanctuary for the modern gentleman.",
  body: [
    "We don't do haircuts. We do rituals.",
    "Every chair at The Black Barber Lounge is built around a single idea — that grooming is not maintenance, it's identity. Sharpened by old-world craft, refined for a city that never sleeps before midnight.",
    "From the first pour to the last brush of talc, every detail is engineered to make you feel like the version of yourself you keep promising to be.",
  ],
  stats: [
    { value: "13.2K", label: "Following" },
    { value: "8+", label: "Years of craft" },
    { value: "60min", label: "Average session" },
  ],
  image: "/assets/images/about.jpg",
};

export const services: Service[] = [
  {
    name: "Signature Haircut",
    description:
      "A consultation-led cut tailored to your face, your hair, your life. Finished with a precision line-up and hot-towel cleanse.",
    priceUSD: "$35",
    priceLBP: "3,150,000 LBP",
    duration: "45 min",
  },
  {
    name: "Beard Sculpting",
    description:
      "Trimmed, shaped, and conditioned. Blade work where it matters, scissor finish for the rest. Beard oil to close.",
    priceUSD: "$20",
    priceLBP: "1,800,000 LBP",
    duration: "30 min",
  },
  {
    name: "Hot Towel Shave",
    description:
      "Five-towel ritual. Pre-shave oil, traditional straight razor, post-shave balm. A ten-minute meditation, scheduled.",
    priceUSD: "$30",
    priceLBP: "2,700,000 LBP",
    duration: "40 min",
  },
  {
    name: "Hair Coloring",
    description:
      "Greys handled with intention. Subtle camouflage or full color, matched precisely to your tone.",
    priceUSD: "$60",
    priceLBP: "5,400,000 LBP",
    duration: "75 min",
  },
  {
    name: "Kids' Cut",
    description:
      "Under 12. Patient, playful, and fast. A first cut they'll actually remember.",
    priceUSD: "$20",
    priceLBP: "1,800,000 LBP",
    duration: "30 min",
  },
  {
    name: "Spa Facial",
    description:
      "A men's facial built around your skin — cleanse, exfoliate, steam, mask. The pause you keep skipping.",
    priceUSD: "$55",
    priceLBP: "4,950,000 LBP",
    duration: "50 min",
  },
  {
    name: "Hot Stone Massage",
    description:
      "Heated basalt stones, focused on the neck, shoulders, and back. Twenty minutes that re-set the week.",
    priceUSD: "$50",
    priceLBP: "4,500,000 LBP",
    duration: "45 min",
  },
  {
    name: "The Lounge Package",
    description:
      "Haircut, beard, hot-towel shave, scalp treatment, spa facial moment, and a drink of your choice. The full two hours.",
    priceUSD: "$120",
    priceLBP: "10,800,000 LBP",
    duration: "120 min",
  },
];

export const experienceChapters: ExperienceChapter[] = [
  {
    numeral: "01",
    title: "Arrival",
    caption:
      "Step out of Beirut, into the lounge. A drink, low light, and your seat already prepared.",
    image: "/assets/images/experience-1.jpg",
  },
  {
    numeral: "02",
    title: "The Chair",
    caption:
      "A consultation, not a transaction. We listen first. Then we cut.",
    image: "/assets/images/experience-2.jpg",
  },
  {
    numeral: "03",
    title: "The Craft",
    caption:
      "Blades, scissors, and a steady hand. Old-school precision, modern shapes.",
    image: "/assets/images/experience-3.jpg",
  },
  {
    numeral: "04",
    title: "The Finish",
    caption:
      "Hot towel. Brush of talc. A look in the mirror. You walk out a degree sharper than you walked in.",
    image: "/assets/images/experience-4.jpg",
  },
];

export const team: Barber[] = [
  {
    name: "Mohamad Taki",
    role: "Master Barber · Founder",
    instagram: "@mohamadtaki",
    portrait: "/assets/images/team-1.jpg",
    action: "/assets/images/team-1-action.jpg",
  },
  {
    name: "Elie Saab",
    role: "Senior Barber · Beard Specialist",
    instagram: "@elie.bbl",
    portrait: "/assets/images/team-2.jpg",
    action: "/assets/images/team-2-action.jpg",
  },
  {
    name: "Rami Khoury",
    role: "Barber · Color Specialist",
    instagram: "@rami.bbl",
    portrait: "/assets/images/team-3.jpg",
    action: "/assets/images/team-3-action.jpg",
  },
  {
    name: "Jad Mansour",
    role: "Barber · Hot Shave Ritualist",
    instagram: "@jad.bbl",
    portrait: "/assets/images/team-4.jpg",
    action: "/assets/images/team-4-action.jpg",
  },
];

export const testimonials: Testimonial[] = [
  {
    name: "Marc A.",
    rating: 5,
    context: "Signature Haircut",
    quote:
      "Best barber in Beirut. Full stop. I've been going for two years and I won't sit in another chair. Karim listens, then delivers — every single time.",
  },
  {
    name: "Joe R.",
    rating: 5,
    context: "Hot Towel Shave",
    quote:
      "I walked in for a shave and walked out feeling like I'd just left a spa. The atmosphere alone is worth the appointment.",
  },
  {
    name: "Anthony K.",
    rating: 5,
    context: "The Lounge Package",
    quote:
      "Bachelor's day before my wedding. Whole groom party in. They turned us into a magazine spread. Unmatched in the city.",
  },
  {
    name: "Karl B.",
    rating: 5,
    context: "Beard Sculpting",
    quote:
      "Elie understands beards better than anyone I've met. Three years of bad shaping fixed in one session.",
  },
  {
    name: "Sami D.",
    rating: 5,
    context: "Signature Haircut",
    quote:
      "Other shops cut your hair. The Black Barber Lounge cuts your image.",
  },
];

export const galleryImages: string[] = Array.from({ length: 12 }, (_, i) => `/assets/images/gallery-${i + 1}.jpg`);

export const marqueeImages: string[] = Array.from({ length: 8 }, (_, i) => `/assets/images/marquee-${i + 1}.jpg`);

export const instagramImages: string[] = Array.from({ length: 9 }, (_, i) => `/assets/images/ig-${i + 1}.jpg`);

export const meta = {
  title: "The Black Barber Lounge & Spa | Beirut",
  description:
    "A premium barber lounge and spa in Tallet El Khayat, Beirut — by Mohamad Taki. Barbershop is not a hobby. It's a lifestyle.",
  ogImage: "/assets/images/hero.jpg",
  siteUrl: "https://theblackbarberlounge.com",
};
