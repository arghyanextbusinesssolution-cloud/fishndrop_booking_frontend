import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { NavBar } from "@/components/shared/NavBar";
import { Footer } from "@/components/shared/Footer";
import { CELEBRATE_PAGES } from "@/lib/seo/celebratePages";
import { SITE_URL, VENUE_FACTS as V } from "@/lib/seo/venueSchema";

const title = "Celebrate in Brooklyn — Private Party & Event Venue | Tropica";
const description = `Birthday parties, baby and bridal showers, corporate events and more at Tropica, a private tropical-garden venue in Brooklyn. Up to ${V.standing} guests, $${V.basePrice} for ${V.includedHours} hours.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/celebrate/` },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/celebrate/`,
    siteName: "Tropica",
    images: [{ url: `${SITE_URL}/home/tropica-venue.jpg`, alt: "Tropica venue, Brooklyn" }],
    locale: "en_US",
    type: "website"
  },
  twitter: { card: "summary_large_image", title, description }
};

export default function CelebrateIndexPage() {
  return (
    <div className="min-h-screen bg-[#F7F1E6] text-[#2E3A33] font-body overflow-x-hidden">
      <NavBar />
      <section className="pt-32 pb-14 md:pt-40 md:pb-20 px-5 sm:px-8 md:px-12 max-w-6xl mx-auto">
        <div className="text-center mb-10 md:mb-14">
          <span className="font-label text-[10px] md:text-xs uppercase tracking-[0.3em] text-[#8A6A33] font-bold">Tropica · {V.address}</span>
          <h1 className="mt-3 font-headline text-4xl md:text-6xl text-[#0F2D24]">
            Celebrate in <span className="italic">Brooklyn</span>
          </h1>
          <div className="w-20 h-0.5 bg-[#C5A46D] mx-auto mt-5" />
          <p className="mt-6 text-[#3A4740] md:text-lg max-w-2xl mx-auto">{V.description}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {CELEBRATE_PAGES.map((p) => (
            <Link
              key={p.slug}
              href={`/celebrate/${p.slug}/`}
              className="group rounded-2xl overflow-hidden border border-[#C5A46D]/40 bg-white/60 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="relative h-44">
                <Image src={p.image} alt={p.h1} fill className="object-cover group-hover:scale-105 transition-transform duration-700" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
              </div>
              <div className="p-5">
                <h2 className="font-headline text-xl text-[#0F2D24]">{p.h1}</h2>
                <p className="mt-2 text-sm text-[#3A4740] leading-relaxed line-clamp-3">{p.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <Footer showCta={false} />
    </div>
  );
}
