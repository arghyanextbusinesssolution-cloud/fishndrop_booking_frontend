"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, Clock, Mail, MapPin, Phone } from "lucide-react";
import api from "@/lib/axios";
import { blogPath, formatBlogDate, type Blog } from "@/lib/blog";
import { fmt12 } from "@/components/events/EventFormPickers";
import { clampCapacity, DEFAULT_VENUE_BASE_PRICE, VENUE_MAX_GUESTS, VENUE_SEATED_GUESTS } from "@/lib/venuePricing";

/* ───────────────────────── Shared bits ───────────────────────── */

/** Venue facts that never change with admin settings (same as backend/src/ai/knowledge.ts). */
const VENUE = {
  includedHours: 5,
  maxHours: 12,
  address: "1007 Hegeman Avenue, Brooklyn, NY 11208",
  phone: "1-866-990-7422",
  phoneHref: "tel:+18669907422",
  email: "Bookings@tropica.nyc"
};

interface Pricing {
  /** Flat price for the whole venue for 5 hours */
  venueBasePrice: number;
  /** Guest limit (25 seated, up to 50 standing) */
  capacity: number;
  extraHourPrice: number;
  djPrice: number;
  photographerBasePrice: number;
  photographerExtraHourPrice: number;
  minDepositAmount: number;
}

/** Defaults match the admin defaults; replaced by the live admin settings as soon as they load. */
const DEFAULT_PRICING: Pricing = {
  venueBasePrice: DEFAULT_VENUE_BASE_PRICE,
  capacity: VENUE_MAX_GUESTS,
  extraHourPrice: 125,
  djPrice: 300,
  photographerBasePrice: 300,
  photographerExtraHourPrice: 150,
  minDepositAmount: 300
};

const useVenuePricing = () => {
  const [pricing, setPricing] = useState<Pricing>(DEFAULT_PRICING);
  useEffect(() => {
    api
      .get("/bookings/venue-capacity")
      .then(({ data }) => {
        if (!data?.success) return;
        setPricing((p) => ({
          venueBasePrice: data.venueBasePrice ?? p.venueBasePrice,
          capacity: clampCapacity(data.totalCapacity),
          extraHourPrice: data.extraHourPrice ?? p.extraHourPrice,
          djPrice: data.djPrice ?? p.djPrice,
          photographerBasePrice: data.photographerBasePrice ?? p.photographerBasePrice,
          photographerExtraHourPrice: data.photographerExtraHourPrice ?? p.photographerExtraHourPrice,
          minDepositAmount: data.minDepositAmount ?? p.minDepositAmount
        }));
      })
      .catch(() => undefined);
  }, []);
  return pricing;
};

const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.7 }
};

const SectionLabel = ({ children }: { children: ReactNode }) => (
  <div className="flex items-center gap-3">
    <div className="w-10 h-0.5 bg-[#C8A96A]" />
    <span className="font-label text-xs uppercase tracking-[0.25em] text-[#C8A96A] font-bold">{children}</span>
  </div>
);

const SectionHeading = ({ label, title, italic, intro }: { label: string; title: string; italic?: string; intro?: string }) => (
  <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-12 md:mb-16 space-y-4">
    <span className="font-label text-[10px] md:text-xs uppercase tracking-[0.3em] text-[#C8A96A] font-bold">{label}</span>
    <h2 className="font-headline text-3xl sm:text-4xl md:text-5xl text-white leading-tight">
      {title} {italic && <span className="italic text-[#C8A96A]">{italic}</span>}
    </h2>
    {intro && <p className="text-white/60 text-sm md:text-base leading-relaxed">{intro}</p>}
  </motion.div>
);

const PrimaryButton = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link
    href={href}
    className="inline-flex items-center justify-center gap-2 bg-[#C8A96A] text-[#071912] px-7 py-3.5 rounded-full font-label text-xs uppercase tracking-[0.2em] font-black hover:brightness-110 transition-all shadow-lg shadow-[#C8A96A]/20"
  >
    {children}
    <ArrowRight className="w-4 h-4" />
  </Link>
);

const GhostButton = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link
    href={href}
    className="inline-flex items-center justify-center gap-2 border border-[#C8A96A]/40 text-[#E5C77A] px-7 py-3.5 rounded-full font-label text-xs uppercase tracking-[0.2em] font-bold hover:bg-[#C8A96A]/10 transition-all"
  >
    {children}
  </Link>
);

/* ───────────────────────── 1. The venue ───────────────────────── */

function VenueIntro({ pricing }: { pricing: Pricing }) {
  const stats = [
    { value: usd(pricing.venueBasePrice), label: `Whole venue · ${VENUE.includedHours} hours` },
    { value: `${Math.min(VENUE_SEATED_GUESTS, pricing.capacity)} / ${pricing.capacity}`, label: "Guests seated / standing" },
    { value: usd(pricing.extraHourPrice), label: "Each extra hour" },
    { value: `${VENUE.maxHours}h`, label: "Longest booking" }
  ];

  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 md:px-12 bg-[#0F3D2E]">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <motion.div {...fadeUp} className="space-y-6">
          <SectionLabel>Welcome to Tropica</SectionLabel>
          <h2 className="font-headline text-3xl sm:text-4xl md:text-5xl text-white leading-tight">
            A private tropical garden, <span className="italic text-[#C8A96A]">all to yourselves</span>
          </h2>
          <p className="text-white/75 text-base md:text-lg leading-relaxed">
            Tucked away in Brooklyn, Tropica is a private event space wrapped floor to ceiling in living greenery and red
            blooms, under a warm timber roof strung with lights. Velvet seating, marble-and-gold tables and a red-carpet
            entrance set the mood from the moment your guests walk in.
          </p>
          <p className="text-white/65 text-sm md:text-base leading-relaxed">
            When you book Tropica, you book the whole space. There are no other parties or strangers, just your people,
            your music and your celebration for up to {VENUE.maxHours} hours.
          </p>
          <div className="pt-2 flex flex-wrap gap-4">
            <PrimaryButton href="/book-venue">Check your date</PrimaryButton>
            <GhostButton href="/book-tour">Book a walkthrough</GhostButton>
          </div>
        </motion.div>

        {/* Photo collage — real photos of the space */}
        <motion.div {...fadeUp} className="grid grid-cols-5 grid-rows-2 gap-3 md:gap-4 h-[460px] sm:h-[560px]">
          <div className="col-span-3 row-span-2 relative rounded-2xl overflow-hidden border border-[#C8A96A]/15 shadow-2xl">
            <Image
              src="/home/tropica-venue.jpg"
              alt="Inside Tropica: greenery walls, red velvet chairs and marble tables along a red carpet"
              fill
              sizes="(max-width: 1024px) 60vw, 30vw"
              className="object-cover hover:scale-105 transition-transform duration-1000"
            />
          </div>
          <div className="col-span-2 relative rounded-2xl overflow-hidden border border-[#C8A96A]/15">
            <Image
              src="/home/tropica-neon-window.jpg"
              alt="Neon-lit window framed by the living wall at Tropica"
              fill
              sizes="(max-width: 1024px) 40vw, 20vw"
              className="object-cover hover:scale-105 transition-transform duration-1000"
            />
          </div>
          <div className="col-span-2 relative rounded-2xl overflow-hidden border border-[#C8A96A]/15">
            <Image
              src="/home/tropica-garden-tables.jpg"
              alt="Tables set beside the illuminated garden wall"
              fill
              sizes="(max-width: 1024px) 40vw, 20vw"
              className="object-cover hover:scale-105 transition-transform duration-1000"
            />
          </div>
        </motion.div>
      </div>

      {/* Key numbers (live from admin settings) */}
      <div className="max-w-7xl mx-auto mt-16 md:mt-20 grid grid-cols-2 md:grid-cols-4 gap-px bg-[#C8A96A]/15 rounded-2xl overflow-hidden border border-[#C8A96A]/15">
        {stats.map((s) => (
          <div key={s.label} className="bg-[#0a2e21] px-4 py-7 md:py-9 text-center">
            <div className="font-headline text-3xl md:text-4xl text-[#C8A96A]">{s.value}</div>
            <div className="mt-2 font-label text-[10px] md:text-xs uppercase tracking-[0.2em] text-white/55 font-bold">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── 2. Occasions ───────────────────────── */

const OCCASIONS = [
  { icon: "cake", title: "Birthday Parties", text: "Milestone birthdays, surprise parties and intimate dinners with your favorite people." },
  { icon: "child_care", title: "Baby Showers", text: "A soft, lush garden backdrop made for gender reveals and showers." },
  { icon: "favorite", title: "Bridal Showers", text: "Celebrate the bride-to-be among flowers, candlelight and champagne." },
  { icon: "school", title: "Graduations", text: "Toast the graduate with family and friends in a space that photographs beautifully." },
  { icon: "business_center", title: "Corporate Events", text: "Team dinners, launches and client nights with two TVs ready for presentations." },
  { icon: "groups", title: "Networking Nights", text: "A private, stylish room for mixers, meetups and community gatherings." }
];

function Occasions() {
  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 md:px-12 bg-[#071912]">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          label="Celebrate here"
          title="Made for the moments"
          italic="that matter"
          intro="Whatever you are celebrating, the space is yours from start to finish."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {OCCASIONS.map((o, i) => (
            <motion.div
              key={o.title}
              {...fadeUp}
              transition={{ duration: 0.6, delay: i * 0.06 }}
              className="group rounded-2xl border border-[#C8A96A]/12 bg-[#0a2e21]/60 p-7 hover:border-[#C8A96A]/40 hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-full bg-[#C8A96A]/10 border border-[#C8A96A]/25 flex items-center justify-center mb-5 group-hover:bg-[#C8A96A]/20 transition-colors">
                <span className="material-symbols-outlined text-[#E5C77A] !text-[26px]">{o.icon}</span>
              </div>
              <h3 className="font-headline text-xl md:text-2xl text-white mb-2">{o.title}</h3>
              <p className="text-white/60 text-sm leading-relaxed">{o.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 3. Package & pricing ───────────────────────── */

function Package({ pricing }: { pricing: Pricing }) {
  const included = [
    "The entire venue, privately, for 5 hours",
    "Two complimentary bottles of champagne",
    "Two TVs for slideshows, music videos or presentations",
    "An on-site helper throughout your event",
    "Shareable QR guest invitations with check-in at the door",
    "Decorations welcome, or ask about our custom decor service"
  ];
  const addOns = [
    { name: "Extra venue hour", price: `${usd(pricing.extraHourPrice)} / hour`, note: `Up to ${VENUE.maxHours} hours in total` },
    { name: "DJ", price: usd(pricing.djPrice), note: "Up to five hours" },
    {
      name: "Photographer",
      price: usd(pricing.photographerBasePrice),
      note: `2 hours, about 50 edited photos · ${usd(pricing.photographerExtraHourPrice)} per extra hour`
    },
    { name: "Catering", price: "Quoted", note: "From our partner restaurants, priced once your menu is set" }
  ];
  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 md:px-12 bg-[#0F3D2E]">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          label="Simple pricing"
          title="One package,"
          italic="everything included"
          intro={`One flat price of ${usd(pricing.venueBasePrice)} for the whole venue for five hours, for up to ${
            pricing.capacity
          } guests. A ${usd(pricing.minDepositAmount)} deposit secures your date and counts toward your total.`}
        />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 md:gap-8">
          {/* Included */}
          <motion.div {...fadeUp} className="lg:col-span-3 rounded-3xl border border-[#C8A96A]/25 bg-gradient-to-br from-[#0a2e21] to-[#071912] p-8 md:p-10 relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#C8A96A]/10 blur-[90px] rounded-full pointer-events-none" />
            <div className="relative">
              <div className="flex items-end gap-3 mb-1">
                <span className="font-headline text-5xl md:text-6xl text-[#C8A96A]">{usd(pricing.venueBasePrice)}</span>
                <span className="text-white/60 text-sm mb-2">for 5 hours</span>
              </div>
              <p className="text-white/50 text-xs uppercase tracking-[0.2em] font-bold mb-8">
                Flat price for the whole venue · up to {Math.min(VENUE_SEATED_GUESTS, pricing.capacity)} seated or {pricing.capacity} standing
              </p>
              <ul className="space-y-4">
                {included.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-white/80 text-sm md:text-base">
                    <span className="material-symbols-outlined text-[#C8A96A] !text-[22px] leading-none mt-0.5">check_circle</span>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-10 flex flex-wrap gap-4">
                <PrimaryButton href="/book-venue">Book the venue</PrimaryButton>
              </div>
            </div>
          </motion.div>

          {/* Add-ons */}
          <motion.div {...fadeUp} className="lg:col-span-2 rounded-3xl border border-[#C8A96A]/12 bg-[#0a2e21]/50 p-8 md:p-10">
            <h3 className="font-headline text-2xl text-white mb-6">Add-ons</h3>
            <div className="divide-y divide-[#C8A96A]/10">
              {addOns.map((a) => (
                <div key={a.name} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-white font-semibold">{a.name}</span>
                    <span className="font-headline text-lg text-[#C8A96A] whitespace-nowrap">{a.price}</span>
                  </div>
                  <p className="text-white/50 text-xs mt-1 leading-relaxed">{a.note}</p>
                </div>
              ))}
            </div>
            <p className="text-white/40 text-xs mt-8 leading-relaxed">
              Start any hour from 10 AM to 11 PM; events end by 3 AM. The remaining balance is due 72 hours before your
              event.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 4. How it works ───────────────────────── */

function HowItWorks({ pricing }: { pricing: Pricing }) {
  const steps = [
    { icon: "event_available", title: "Pick your date", text: "Choose a date, start time and guest count and see live availability and your price instantly." },
    { icon: "lock", title: "Secure it", text: `Pay the ${usd(pricing.minDepositAmount)} deposit online to lock in your date. The balance is due 72 hours before.` },
    { icon: "qr_code_2", title: "Invite your guests", text: "Share your invitation link. Every guest gets their own QR pass for check-in at the door." },
    { icon: "celebration", title: "Celebrate", text: "Arrive, and the space is ready and yours. We take care of the rest." }
  ];

  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 md:px-12 bg-[#071912]">
      <div className="max-w-7xl mx-auto">
        <SectionHeading label="How it works" title="Booked in" italic="minutes" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((s, i) => (
            <motion.div key={s.title} {...fadeUp} transition={{ duration: 0.6, delay: i * 0.08 }} className="relative text-center px-2">
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-8 left-[calc(50%+44px)] right-[calc(-50%+44px)] h-px bg-gradient-to-r from-[#C8A96A]/40 to-[#C8A96A]/5" />
              )}
              <div className="relative mx-auto w-16 h-16 rounded-full border border-[#C8A96A]/35 bg-[#0a2e21] flex items-center justify-center mb-5">
                <span className="material-symbols-outlined text-[#E5C77A] !text-[30px]">{s.icon}</span>
                <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#C8A96A] text-[#071912] text-[11px] font-black flex items-center justify-center">
                  {i + 1}
                </span>
              </div>
              <h3 className="font-headline text-xl text-white mb-2">{s.title}</h3>
              <p className="text-white/55 text-sm leading-relaxed">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 5. Catering partners ───────────────────────── */

const CATERERS = [
  { name: "Jamaican Jerk House", cuisine: "Jamaican & Caribbean", icon: "local_fire_department" },
  { name: "East Coast Street Tacos", cuisine: "Mexican street food", icon: "lunch_dining" },
  { name: "Cooklyn Eats", cuisine: "Southern soul food", icon: "restaurant" }
];

function Catering() {
  return (
    <section className="relative py-20 md:py-28 px-4 sm:px-6 md:px-12 overflow-hidden">
      <div className="absolute inset-0">
        <Image src="/home/tropica-lounge-aisle.jpg" alt="" fill sizes="100vw" className="object-cover brightness-[0.25] blur-[2px] scale-110" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#071912] via-[#071912]/70 to-[#0F3D2E]" />
      </div>
      <div className="relative max-w-7xl mx-auto">
        <SectionHeading
          label="Catering"
          title="Brooklyn flavor,"
          italic="served at your table"
          intro="Feed your guests from our partner restaurants. Choose one kitchen or mix and match, and our team will put together your menu and quote."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
          {CATERERS.map((c, i) => (
            <motion.div
              key={c.name}
              {...fadeUp}
              transition={{ duration: 0.6, delay: i * 0.08 }}
              className="rounded-2xl border border-[#C8A96A]/20 bg-[#071912]/70 backdrop-blur-md p-8 text-center"
            >
              <span className="material-symbols-outlined text-[#E5C77A] !text-[40px] mb-4 block">{c.icon}</span>
              <h3 className="font-headline text-2xl text-white mb-1">{c.name}</h3>
              <p className="font-label text-[10px] uppercase tracking-[0.25em] text-[#C8A96A] font-bold">{c.cuisine}</p>
            </motion.div>
          ))}
        </div>
        <motion.div {...fadeUp} className="text-center mt-10">
          <GhostButton href="/our-dining">Explore our dining</GhostButton>
        </motion.div>
      </div>
    </section>
  );
}

/* ───────────────────────── 6. Upcoming events (live) ───────────────────────── */

interface HomeEvent {
  _id: string;
  title: string;
  slug: string;
  date: string;
  startTime: string;
  venueName: string;
  flyerUrl: string;
  eventStartAt?: string | null;
}

function UpcomingEvents() {
  const [events, setEvents] = useState<HomeEvent[]>([]);
  useEffect(() => {
    api
      .get("/events/public")
      .then(({ data }) => {
        const now = Date.now();
        const list: HomeEvent[] = (data.events || [])
          .filter((e: HomeEvent) => !e.eventStartAt || new Date(e.eventStartAt).getTime() > now - 8 * 3600_000)
          .sort((a: HomeEvent, b: HomeEvent) => (a.eventStartAt || a.date).localeCompare(b.eventStartAt || b.date))
          .slice(0, 3);
        setEvents(list);
      })
      .catch(() => undefined);
  }, []);

  if (!events.length) return null;

  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 md:px-12 bg-[#0F3D2E]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <motion.div {...fadeUp} className="space-y-4">
            <SectionLabel>What&apos;s on</SectionLabel>
            <h2 className="font-headline text-3xl sm:text-4xl md:text-5xl text-white leading-tight">
              Upcoming <span className="italic text-[#C8A96A]">events</span>
            </h2>
          </motion.div>
          <Link href="/events/" className="inline-flex items-center gap-2 text-[#C8A96A] text-xs font-bold uppercase tracking-[0.2em] hover:gap-3 transition-all">
            See all events <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((e) => {
            const d = new Date(`${new Date(e.date).toISOString().slice(0, 10)}T12:00:00Z`);
            return (
              <Link
                key={e._id}
                href={`/events/${e.slug}/`}
                className="group rounded-2xl border border-[#C8A96A]/12 bg-[#0a2e21]/60 overflow-hidden hover:border-[#C8A96A]/50 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-black">
                  <img src={e.flyerUrl} alt={e.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-3 left-3 rounded-xl bg-black/75 backdrop-blur px-3 py-2 text-center leading-none border border-white/10">
                    <div className="text-[10px] uppercase font-bold tracking-wider text-[#C8A96A]">
                      {d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" })}
                    </div>
                    <div className="text-xl font-black text-white">{d.getUTCDate()}</div>
                  </div>
                </div>
                <div className="p-5 space-y-2">
                  <h3 className="text-lg font-bold text-white leading-snug line-clamp-2 group-hover:text-[#E0C68E] transition-colors">{e.title}</h3>
                  <p className="flex items-center gap-1.5 text-xs text-white/55">
                    <Clock className="w-3.5 h-3.5 text-[#C8A96A]" />
                    {d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" })} · {fmt12(e.startTime)}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-white/55 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-[#C8A96A] shrink-0" />
                    <span className="truncate">{e.venueName}</span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 7. Photo strip ───────────────────────── */

const VENUE_PHOTOS = [
  { src: "/home/tropica-entrance.jpg", alt: "The red-carpet entrance into Tropica" },
  { src: "/home/tropica-garden-tables.jpg", alt: "Velvet chairs beside the illuminated living wall" },
  { src: "/venue_ambience.jpg", alt: "Tropica's garden room set for a private event" },
  { src: "/home/tropica-neon-window.jpg", alt: "Neon window light against the greenery" },
  { src: "/home/tropica-lounge-aisle.jpg", alt: "The full room looking toward the neon-framed back door" }
];

function PhotoStrip() {
  const [uploaded, setUploaded] = useState<{ src: string; alt: string }[]>([]);
  useEffect(() => {
    // Photos the team approves in the admin gallery show up here first
    api
      .get("/gallery/public")
      .then(({ data }) => {
        if (!Array.isArray(data?.photos)) return;
        setUploaded(data.photos.slice(0, 5).map((p: any) => ({ src: p.imageUrl, alt: p.title || "Tropica gallery photo" })));
      })
      .catch(() => undefined);
  }, []);

  const photos = [...uploaded, ...VENUE_PHOTOS].slice(0, 5);

  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 md:px-12 bg-[#071912]">
      <div className="max-w-7xl mx-auto">
        <SectionHeading label="Inside Tropica" title="Take a" italic="look around" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4">
          {photos.map((p, i) => (
            <motion.div
              key={p.src}
              {...fadeUp}
              transition={{ duration: 0.6, delay: i * 0.06 }}
              className={`relative rounded-2xl overflow-hidden border border-[#C8A96A]/12 aspect-[9/16] ${i === 4 ? "hidden md:block" : ""}`}
            >
              <img src={p.src} alt={p.alt} loading="lazy" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
            </motion.div>
          ))}
        </div>
        <motion.div {...fadeUp} className="flex flex-wrap justify-center gap-4 mt-12">
          <GhostButton href="/gallery">View the gallery</GhostButton>
          <PrimaryButton href="/book-tour">See it in person</PrimaryButton>
        </motion.div>
      </div>
    </section>
  );
}

/* ───────────────────────── 8. From the journal (live) ───────────────────────── */

function Journal() {
  const [posts, setPosts] = useState<Blog[]>([]);
  useEffect(() => {
    api
      .get("/blog?page=1&limit=3")
      .then(({ data }) => setPosts(data?.blogs || []))
      .catch(() => undefined);
  }, []);

  if (!posts.length) return null;

  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 md:px-12 bg-[#0F3D2E]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <motion.div {...fadeUp} className="space-y-4">
            <SectionLabel>The Tropica Journal</SectionLabel>
            <h2 className="font-headline text-3xl sm:text-4xl md:text-5xl text-white leading-tight">
              Ideas & <span className="italic text-[#C8A96A]">inspiration</span>
            </h2>
          </motion.div>
          <Link href="/blog/" className="inline-flex items-center gap-2 text-[#C8A96A] text-xs font-bold uppercase tracking-[0.2em] hover:gap-3 transition-all">
            Read the journal <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {posts.map((b) => (
            <Link
              key={b._id}
              href={blogPath(b.slug)}
              className="group rounded-2xl border border-[#C8A96A]/10 bg-[#0a2e21] overflow-hidden hover:border-[#C8A96A]/30 transition-all duration-500"
            >
              <div className="aspect-video overflow-hidden">
                <img src={b.coverImage} alt={b.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              </div>
              <div className="p-6">
                <p className="flex items-center gap-1.5 text-[10px] text-[#C8A96A]/60 mb-3">
                  <CalendarDays className="w-3 h-3" />
                  {formatBlogDate(b, { month: "long", day: "numeric", year: "numeric" })}
                </p>
                <h3 className="font-headline text-lg italic text-white mb-2 group-hover:text-[#C8A96A] transition-colors line-clamp-2 leading-snug">{b.title}</h3>
                <p className="text-white/45 text-xs line-clamp-2 leading-relaxed">{b.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 9. Visit / contact ───────────────────────── */

function Visit() {
  const mapQuery = encodeURIComponent(`Tropica, ${VENUE.address}`);
  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 md:px-12 bg-[#071912]">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-stretch">
        <motion.div {...fadeUp} className="space-y-8 flex flex-col justify-center">
          <div className="space-y-4">
            <SectionLabel>Visit us</SectionLabel>
            <h2 className="font-headline text-3xl sm:text-4xl md:text-5xl text-white leading-tight">
              Come see the space <span className="italic text-[#C8A96A]">before you book</span>
            </h2>
            <p className="text-white/65 leading-relaxed">
              Book a walkthrough and we will show you around, talk through your plans and answer every question.
            </p>
          </div>
          <ul className="space-y-4 text-white/80">
            <li className="flex items-start gap-4">
              <MapPin className="w-5 h-5 text-[#C8A96A] shrink-0 mt-0.5" />
              <a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                {VENUE.address}
              </a>
            </li>
            <li className="flex items-center gap-4">
              <Phone className="w-5 h-5 text-[#C8A96A] shrink-0" />
              <a href={VENUE.phoneHref} className="hover:text-white">{VENUE.phone}</a>
            </li>
            <li className="flex items-center gap-4">
              <Mail className="w-5 h-5 text-[#C8A96A] shrink-0" />
              <a href={`mailto:${VENUE.email}`} className="hover:text-white">{VENUE.email}</a>
            </li>
          </ul>
          <div className="flex flex-wrap gap-4">
            <PrimaryButton href="/book-tour">Book a walkthrough</PrimaryButton>
            <GhostButton href="/book-venue">Check availability</GhostButton>
          </div>
        </motion.div>

        <motion.div {...fadeUp} className="rounded-3xl overflow-hidden border border-[#C8A96A]/15 min-h-[320px] lg:min-h-[440px] bg-[#0a2e21]">
          <iframe
            title="Map to Tropica, 1007 Hegeman Avenue, Brooklyn"
            src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
            className="w-full h-full min-h-[320px] lg:min-h-[440px] grayscale-[35%] contrast-110"
            style={{ border: 0 }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </motion.div>
      </div>
    </section>
  );
}

/* ───────────────────────── Page assembly ───────────────────────── */

export function HomeSections() {
  const pricing = useVenuePricing();
  return (
    <>
      <VenueIntro pricing={pricing} />
      <Occasions />
      <Package pricing={pricing} />
      <HowItWorks pricing={pricing} />
      <Catering />
      <UpcomingEvents />
      <PhotoStrip />
      <Journal />
      <Visit />
    </>
  );
}

