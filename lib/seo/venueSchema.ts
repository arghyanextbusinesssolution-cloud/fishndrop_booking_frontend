/**
 * Public venue facts + schema.org structured data (JSON-LD) for search engines and AI assistants
 * (Google, Bing / ChatGPT search, Perplexity, Gemini).
 *
 * Keep these facts in step with backend/src/ai/knowledge.ts (the AI booking bot's approved facts).
 * Prices are the admin defaults; the live prices can change in the admin panel, so pages say "from".
 */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.tropica.nyc").replace(/\/+$/, "");

export const VENUE_FACTS = {
  name: "Tropica",
  legalName: "Tropica Venue",
  description:
    "Tropica is a private tropical-garden event space in Brooklyn, New York for birthday parties, baby showers, bridal showers, graduations, corporate and networking events, repasses and private celebrations. You book the whole venue — no other parties.",
  street: "1007 Hegeman Avenue",
  city: "Brooklyn",
  region: "NY",
  postalCode: "11208",
  country: "US",
  address: "1007 Hegeman Avenue, Brooklyn, NY 11208",
  phone: "+1-866-990-7422",
  phoneDisplay: "1-866-990-7422",
  email: "Bookings@tropica.nyc",
  seated: 25,
  standing: 50,
  basePrice: 800,
  includedHours: 5,
  extraHourPrice: 125,
  maxHours: 12,
  deposit: 300,
  djPrice: 300,
  photographerPrice: 300,
  /** Start times 10 AM – 11 PM, events end by 3 AM. */
  firstStart: "10:00",
  latestEnd: "03:00",
  images: ["/home/tropica-venue.jpg", "/home/tropica-garden-tables.jpg", "/home/tropica-lounge-aisle.jpg", "/home/tropica-entrance.jpg"],
  occasions: [
    "Birthday parties",
    "Baby showers",
    "Bridal showers",
    "Graduation parties",
    "Corporate events",
    "Networking events",
    "Repasses and celebrations of life",
    "Private dinners and celebrations"
  ],
  included: [
    "The whole venue, private to your group",
    "Two large-screen TVs",
    "Two complimentary bottles of champagne",
    "Surround-sound speakers with Bluetooth or DJ hookup",
    "An on-site helper for cleanup and guest support"
  ]
} as const;

const abs = (path: string) => `${SITE_URL}${path}`;
const VENUE_ID = `${SITE_URL}/#venue`;

/** EventVenue + LocalBusiness + WebSite — rendered once, in the root layout. */
export const siteJsonLd = () => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["EventVenue", "LocalBusiness"],
      "@id": VENUE_ID,
      name: VENUE_FACTS.name,
      alternateName: VENUE_FACTS.legalName,
      description: VENUE_FACTS.description,
      url: abs("/"),
      logo: abs("/tropica-logo.png"),
      image: VENUE_FACTS.images.map(abs),
      telephone: VENUE_FACTS.phone,
      email: VENUE_FACTS.email,
      priceRange: "$$",
      address: {
        "@type": "PostalAddress",
        streetAddress: VENUE_FACTS.street,
        addressLocality: VENUE_FACTS.city,
        addressRegion: VENUE_FACTS.region,
        postalCode: VENUE_FACTS.postalCode,
        addressCountry: VENUE_FACTS.country
      },
      areaServed: [
        { "@type": "City", name: "Brooklyn" },
        { "@type": "City", name: "New York City" }
      ],
      maximumAttendeeCapacity: VENUE_FACTS.standing,
      amenityFeature: [
        { "@type": "LocationFeatureSpecification", name: "Private venue rental (whole space)", value: true },
        { "@type": "LocationFeatureSpecification", name: `Seats ${VENUE_FACTS.seated} guests`, value: true },
        { "@type": "LocationFeatureSpecification", name: `Up to ${VENUE_FACTS.standing} guests standing`, value: true },
        { "@type": "LocationFeatureSpecification", name: "Large-screen TVs", value: true },
        { "@type": "LocationFeatureSpecification", name: "Surround-sound speakers with Bluetooth / DJ hookup", value: true },
        { "@type": "LocationFeatureSpecification", name: "Refrigeration kitchen", value: true }
      ],
      makesOffer: {
        "@type": "Offer",
        name: `Private venue rental — ${VENUE_FACTS.includedHours} hours`,
        description: `The whole venue for up to ${VENUE_FACTS.standing} guests for ${VENUE_FACTS.includedHours} hours. Extra hours $${VENUE_FACTS.extraHourPrice} each, up to ${VENUE_FACTS.maxHours} hours total.`,
        price: VENUE_FACTS.basePrice,
        priceCurrency: "USD",
        url: abs("/book-venue/")
      },
      potentialAction: {
        "@type": "ReserveAction",
        target: abs("/book-venue/"),
        name: "Check your date and book the venue"
      }
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: abs("/"),
      name: "Tropica",
      publisher: { "@id": VENUE_ID }
    }
  ]
});

export type Faq = { q: string; a: string };

export const faqJsonLd = (faqs: readonly Faq[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))
});

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) }))
});

/** Serialize for a <script type="application/ld+json"> tag; escapes "<" so content can't close the tag. */
export const toJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
