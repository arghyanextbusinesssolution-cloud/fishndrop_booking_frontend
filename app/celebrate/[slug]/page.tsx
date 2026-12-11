import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronDown, Clock, MapPin, Phone, Users, Wallet } from "lucide-react";
import { NavBar } from "@/components/shared/NavBar";
import { Footer } from "@/components/shared/Footer";
import { CELEBRATE_PAGES, getCelebratePage } from "@/lib/seo/celebratePages";
import { breadcrumbJsonLd, faqJsonLd, SITE_URL, toJsonLd, VENUE_FACTS as V } from "@/lib/seo/venueSchema";

/** Only the slugs in CELEBRATE_PAGES exist; anything else is a 404. Pages are built at deploy time. */
export const dynamicParams = false;
export const generateStaticParams = () => CELEBRATE_PAGES.map((p) => ({ slug: p.slug }));

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const page = getCelebratePage(params.slug);
  if (!page) return {};
  const url = `${SITE_URL}/celebrate/${page.slug}/`;
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: {
      title: page.title,
      description: page.description,
      url,
      siteName: "Tropica",
      images: [{ url: `${SITE_URL}${page.image}`, alt: page.h1 }],
      locale: "en_US",
      type: "website"
    },
    twitter: { card: "summary_large_image", title: page.title, description: page.description }
  };
}

const GREEN_BTN =
  "w-full sm:w-auto text-center rounded-full bg-[#0F2D24] text-[#F7F1E6] px-8 py-4 font-label text-xs uppercase tracking-[0.2em] font-black shadow-lg shadow-[#0F2D24]/25 hover:bg-[#16402F] transition-all";
const OUTLINE_BTN =
  "w-full sm:w-auto text-center rounded-full border-2 border-[#0F2D24] text-[#0F2D24] px-8 py-4 font-label text-xs uppercase tracking-[0.2em] font-black hover:bg-[#0F2D24]/5 transition-all";
const GOLD_BTN =
  "w-full sm:w-auto text-center rounded-full bg-[#C5A46D] text-[#0F2D24] px-8 py-4 font-label text-xs uppercase tracking-[0.2em] font-black shadow-xl shadow-black/30 hover:bg-[#D2B37E] transition-all";
const EYEBROW = "font-label text-[10px] md:text-xs uppercase tracking-[0.3em] text-[#8A6A33] font-bold";
const RULE = "w-20 h-0.5 bg-[#C5A46D] mx-auto mt-5";

export default function CelebratePage({ params }: { params: { slug: string } }) {
  const page = getCelebratePage(params.slug);
  if (!page) notFound();

  const facts = [
    { icon: Users, label: "Capacity", value: `${V.seated} seated · ${V.standing} standing` },
    { icon: Wallet, label: "Price", value: `$${V.basePrice} for ${V.includedHours} hours` },
    { icon: Clock, label: "Hours", value: "Start 10 AM–11 PM · end by 3 AM" },
    { icon: MapPin, label: "Location", value: V.address }
  ];
  const others = CELEBRATE_PAGES.filter((p) => p.slug !== page.slug);
  const jsonLd = [
    faqJsonLd(page.faqs),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Celebrate in Brooklyn", path: "/celebrate/" },
      { name: page.name, path: `/celebrate/${page.slug}/` }
    ])
  ];

  return (
    <div className="min-h-screen bg-[#F7F1E6] text-[#2E3A33] font-body overflow-x-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
      <NavBar />

      {/* Hero */}
      <section className="relative min-h-[70vh] flex items-center pt-24 pb-12 md:pt-32 md:pb-16">
        <Image src={page.image} alt={`${page.h1} — Tropica`} fill priority className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A2019]/95 via-[#0A2019]/80 to-[#0A2019]/40" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 md:px-12">
          <div className="max-w-2xl">
            <nav aria-label="Breadcrumb" className="font-label text-[10px] md:text-xs uppercase tracking-[0.25em] text-[#C5A46D] font-bold">
              <Link href="/celebrate/" className="hover:text-white">
                Celebrate in Brooklyn
              </Link>
            </nav>
            <h1 className="mt-4 font-headline text-4xl sm:text-5xl md:text-6xl text-white leading-[1.08]">{page.h1}</h1>
            <div className="w-24 h-0.5 bg-[#C5A46D] my-5 md:my-7" />
            <p className="text-white/95 text-base md:text-lg leading-relaxed mb-7 md:mb-9">{page.intro}</p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Link href="/book-venue/" className={GOLD_BTN}>
                Check your date
              </Link>
              <Link
                href="/book-tour/"
                className="w-full sm:w-auto text-center rounded-full border-2 border-[#F7F1E6]/80 text-[#F7F1E6] px-8 py-4 font-label text-xs uppercase tracking-[0.2em] font-black hover:bg-white/10 transition-all"
              >
                Book a walkthrough
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick facts */}
      <section className="bg-[#0F2D24]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 md:px-12 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3">
              <Icon className="w-7 h-7 shrink-0 text-[#C5A46D]" strokeWidth={1.5} />
              <div>
                <p className="font-label text-[10px] uppercase tracking-[0.25em] text-[#C5A46D] font-bold">{label}</p>
                <p className="mt-1 text-[#F7F1E6] text-sm md:text-base">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Tropica */}
      <section className="bg-[#F7F1E6]">
        <div className="py-14 md:py-20 px-5 sm:px-8 md:px-12 max-w-6xl mx-auto">
          <div className="text-center mb-10 md:mb-12">
            <span className={EYEBROW}>Tropica · Brooklyn, NY</span>
            <h2 className="mt-3 font-headline text-3xl md:text-5xl text-[#0F2D24]">
              Why <span className="italic">Tropica</span>
            </h2>
            <div className={RULE} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
            {page.reasons.map((r) => (
              <div key={r.title} className="rounded-2xl border border-[#C5A46D]/40 bg-white/60 p-6 md:p-7 shadow-sm">
                <h3 className="font-headline text-xl md:text-2xl text-[#0F2D24] mb-2">{r.title}</h3>
                <p className="text-[15px] leading-relaxed text-[#3A4740]">{r.text}</p>
                {r.href && (
                  <Link href={r.href} className="mt-4 inline-block font-label text-[11px] uppercase tracking-[0.2em] font-black text-[#0F2D24] underline-offset-4 hover:underline">
                    {r.cta} →
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What's included */}
      <section className="bg-[#E8DDCA]">
        <div className="py-14 md:py-20 px-5 sm:px-8 md:px-12 max-w-4xl mx-auto">
          <h2 className="text-center font-headline text-3xl md:text-4xl text-[#0F2D24]">
            Included with your <span className="italic">${V.basePrice}</span> booking
          </h2>
          <div className={`${RULE} mb-8`} />
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
            {V.included.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 w-6 h-6 shrink-0 rounded-full bg-[#0F2D24] flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 text-[#F7F1E6]" strokeWidth={3} />
                </span>
                <span className="text-[15px] md:text-base leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-[#3A4740] text-center">
            Extra hours ${V.extraHourPrice} each, up to {V.maxHours} hours total. Add a DJ (${V.djPrice}), photographer (from ${V.photographerPrice}) or
            partner catering.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[#F7F1E6]">
        <div className="py-14 md:py-20 px-5 sm:px-8 md:px-12 max-w-3xl mx-auto">
          <h2 className="text-center font-headline text-3xl md:text-5xl text-[#0F2D24]">
            Frequently Asked <span className="italic">Questions</span>
          </h2>
          <div className={`${RULE} mb-10`} />
          <div className="space-y-3">
            {page.faqs.map(({ q, a }, i) => (
              <details key={q} open={i === 0} className="group rounded-2xl border border-[#C5A46D]/40 bg-white/60 open:border-[#0F2D24]/30">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-5 py-4 md:px-6 md:py-5 [&::-webkit-details-marker]:hidden">
                  <h3 className="font-headline text-base md:text-lg text-[#0F2D24]">{q}</h3>
                  <ChevronDown className="w-5 h-5 shrink-0 text-[#0F2D24] transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-5 pb-5 md:px-6 text-sm md:text-base text-[#3A4740] leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA + related pages */}
      <section className="bg-[#E8DDCA]">
        <div className="py-14 md:py-20 px-5 sm:px-8 md:px-12 max-w-4xl mx-auto text-center">
          <h2 className="font-headline text-3xl md:text-5xl text-[#0F2D24]">
            Ready to <span className="italic">celebrate?</span>
          </h2>
          <p className="mt-4 mb-8 text-[#3A4740] md:text-lg">Check your date online or call us — we&apos;ll help you plan.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
            <Link href="/book-venue/" className={GREEN_BTN}>
              Check your date
            </Link>
            <a href={`tel:${V.phone.replace(/-/g, "")}`} className={`${OUTLINE_BTN} inline-flex items-center justify-center gap-2`}>
              <Phone className="w-4 h-4" /> {V.phoneDisplay}
            </a>
          </div>

          <div className="mt-14">
            <p className={EYEBROW}>More ways to celebrate in Brooklyn</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {others.map((p) => (
                <Link
                  key={p.slug}
                  href={`/celebrate/${p.slug}/`}
                  className="rounded-full border border-[#0F2D24]/25 bg-[#F7F1E6] px-4 py-2 text-sm text-[#0F2D24] hover:border-[#0F2D24] transition-colors"
                >
                  {p.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer showCta={false} />
    </div>
  );
}
