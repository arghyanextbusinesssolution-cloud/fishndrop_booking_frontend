"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { CalendarPlus, Users, Ticket, QrCode, BarChart3, CreditCard, ChevronRight, ChevronDown, Check, Wallet, CalendarCheck } from "lucide-react";
import { NavBar } from "@/components/shared/NavBar";
import { Footer } from "@/components/shared/Footer";
import { NavSpinnerLink } from "@/components/shared/NavSpinnerLink";
import { useAuthStore } from "@/store/authStore";

/**
 * /create-event — shareable landing page for event organizers (homepage → "Create an event / sell tickets").
 * Logged-out visitors go to organizer sign up / login; a signed-in organizer goes straight to the form / dashboard.
 */
const noopSubscribe = () => () => {};
const useOrganizerLinks = () => {
  const role = useAuthStore((s) => s.user?.role);
  // false on the server and during hydration, true afterwards — keeps the first client render equal to the server's
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  return hydrated && role === "promoter"
    ? { create: "/promoter/events/new", login: "/promoter" }
    : { create: "/promoter/register?tab=signup", login: "/promoter/register?tab=login" };
};

const VENUES = [
  { title: "Tropica", text: "Our garden venue in Brooklyn — date check built in.", img: "/home/tropica-garden-tables.jpg" },
  { title: "Affiliated Venues", text: "Partner spaces across the city.", img: "/home/tropica-lounge-aisle.jpg" },
  { title: "Your Own Location", text: "Any address — you bring the place, we run the tickets.", img: "/home/tropica-neon-window.jpg" }
];

const FEATURES = [
  { icon: Ticket, title: "Paid Tickets" },
  { icon: CalendarCheck, title: "Free RSVPs" },
  { icon: QrCode, title: "Secure QR Codes" },
  { icon: BarChart3, title: "Organizer Dashboard" },
  { icon: CreditCard, title: "Stripe Payouts" }
];

const STEPS = [
  { icon: CalendarPlus, title: "Create Your Event", text: "Add your details, pick any venue, and set ticket prices or free RSVPs." },
  { icon: Ticket, title: "Sell Tickets", text: "Share your event link on Instagram and anywhere else to sell tickets." },
  { icon: Users, title: "Manage Attendees", text: "Track sales, see your guest list, and check guests in with QR codes." },
  { icon: Wallet, title: "Receive Payouts", text: "Ticket sales are paid out to your connected Stripe account." }
];

const FAQS = [
  {
    q: "Do I have to host my event at Tropica?",
    a: "No. You can sell tickets for an event at your own location, at one of our affiliated venues, or at Tropica — any address works. You don't need to book our venue to use Tropica ticketing."
  },
  {
    q: "How much does it cost?",
    a: "Tropica charges a 5% platform fee per paid ticket, plus Stripe payment processing fees. There is no upfront Tropica fee to publish an event."
  },
  {
    q: "Who pays the fees — me or my ticket buyers?",
    a: "You choose. Pass the fees to ticket buyers so you keep your full ticket price, or absorb them yourself and they're deducted from your ticket sales."
  },
  {
    q: "Are free RSVP events charged?",
    a: "Tropica's 5% platform fee applies to paid ticket sales."
  },
  {
    q: "When do I get paid?",
    a: "Payouts go to your connected Stripe account, following Stripe's payout schedule and account requirements."
  },
  {
    q: "What about refunds or a canceled event?",
    a: "Email our team at events@tropica.nyc and we'll help you handle refunds and cancellations for your event."
  }
];

const GOLD_BTN =
  "w-full sm:w-auto text-center rounded-full bg-gradient-to-br from-[#C8A96A] via-[#E8CB8A] to-[#C8A96A] text-[#0d1612] px-8 py-4 font-label text-xs uppercase tracking-[0.2em] font-black shadow-xl shadow-[#C8A96A]/20 hover:scale-[1.02] transition-all";
const OUTLINE_BTN =
  "w-full sm:w-auto text-center rounded-full border-2 border-[#C8A96A]/80 text-[#E8CB8A] px-8 py-4 font-label text-xs uppercase tracking-[0.2em] font-black hover:bg-[#C8A96A]/10 hover:border-[#E8CB8A] transition-all";

/* ---------- Pricing (display only — the real fees are calculated at checkout) ---------- */
const TROPICA_PCT = 0.05;
const STRIPE_PCT = 0.029;
const STRIPE_FIXED = 0.3;
type FeePayer = "buyer" | "promoter";

const cents = (n: number) => Math.round(n * 100) / 100;
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });

/** Estimated per-ticket breakdown. Buyer-pays grosses the price up so the promoter keeps the full ticket price. */
const estimateTicket = (price: number, payer: FeePayer) => {
  if (!(price > 0)) return { buyerPays: 0, tropica: 0, stripe: 0, fees: 0, promoterGets: 0 };
  const tropica = cents(price * TROPICA_PCT);
  if (payer === "promoter") {
    const stripe = cents(price * STRIPE_PCT + STRIPE_FIXED);
    return { buyerPays: price, tropica, stripe, fees: cents(tropica + stripe), promoterGets: cents(price - tropica - stripe) };
  }
  const buyerPays = cents((price + tropica + STRIPE_FIXED) / (1 - STRIPE_PCT));
  return { buyerPays, tropica, stripe: cents(buyerPays - price - tropica), fees: cents(buyerPays - price), promoterGets: price };
};

const PRICING_POINTS = [
  "Tropica charges a 5% platform fee on paid ticket sales.",
  "Stripe payment processing fees apply separately.",
  "No upfront Tropica platform fee to publish an event.",
  "Promoters choose whether to absorb the fees or pass them to ticket buyers.",
  "Track ticket sales and manage guests from your dashboard.",
  "Receive payouts through Stripe Connect, subject to its payout schedule and account requirements."
];

const Row = ({ label, value, strong }: { label: string; value: string; strong?: boolean }) => (
  <div className={`flex items-center justify-between gap-4 py-2.5 ${strong ? "text-white font-semibold" : "text-white/90"}`}>
    <span className="text-sm">{label}</span>
    <span className={strong ? "font-headline text-lg text-[#E8CB8A] tabular-nums" : "text-sm tabular-nums"}>{value}</span>
  </div>
);

const PAYER_OPTIONS: ReadonlyArray<readonly [FeePayer, string]> = [
  ["buyer", "Buyer Pays Fees"],
  ["promoter", "Promoter Pays Fees"]
];

const PayerToggle = ({ value, onChange }: { value: FeePayer; onChange: (v: FeePayer) => void }) => (
  <div role="radiogroup" aria-label="Who pays the fees" className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#071912] border border-[#C8A96A]/25">
    {PAYER_OPTIONS.map(([key, label]) => (
      <button
        key={key}
        type="button"
        role="radio"
        aria-checked={value === key}
        onClick={() => onChange(key)}
        className={`rounded-full px-3 py-2.5 font-label text-[10px] sm:text-[11px] uppercase tracking-[0.15em] font-black transition-all ${
          value === key ? "bg-[#C8A96A] text-[#0d1612] shadow-lg" : "text-[#E8CB8A]/80 hover:text-[#E8CB8A]"
        }`}
      >
        {label}
      </button>
    ))}
  </div>
);

const PricingExample = () => {
  const promoter = estimateTicket(50, "promoter");
  const buyer = estimateTicket(50, "buyer");
  return (
    <div className="rounded-2xl border border-[#C8A96A]/25 bg-[#0b2219] p-6 md:p-8">
      <span className="font-label text-[10px] uppercase tracking-[0.3em] text-[#C8A96A] font-bold">Example</span>
      <h3 className="mt-2 font-headline text-2xl text-white">One $50 Ticket</h3>
      <div className="mt-5 divide-y divide-white/10">
        <Row label="Ticket price" value={usd(50)} />
        <Row label="Tropica fee (5%)" value={usd(promoter.tropica)} />
        <Row label="Estimated Stripe fee (2.9% + $0.30)" value={usd(promoter.stripe)} />
        <Row label="Total estimated fees" value={usd(promoter.fees)} strong />
      </div>
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#071912] border border-white/10 p-4">
          <p className="font-label text-[10px] uppercase tracking-[0.2em] text-[#C8A96A] font-bold">Promoter pays fees</p>
          <p className="mt-2 text-sm text-white/90">
            Buyer pays {usd(50)}. You receive about <span className="text-[#E8CB8A] font-semibold">{usd(promoter.promoterGets)}</span>.
          </p>
        </div>
        <div className="rounded-xl bg-[#071912] border border-white/10 p-4">
          <p className="font-label text-[10px] uppercase tracking-[0.2em] text-[#C8A96A] font-bold">Buyer pays fees</p>
          <p className="mt-2 text-sm text-white/90">
            Buyer pays about {usd(buyer.buyerPays)}. You receive the full <span className="text-[#E8CB8A] font-semibold">{usd(50)}</span>.
          </p>
        </div>
      </div>
      <p className="mt-4 text-xs text-white/80 leading-relaxed">
        When buyers pay the fees, Stripe processing applies to the full amount charged, so their total is slightly more than {usd(50 + promoter.fees)}.
        The final ticket price and all fees are shown before checkout.
      </p>
    </div>
  );
};

const FeeCalculator = () => {
  const [price, setPrice] = useState("50");
  const [qty, setQty] = useState("100");
  const [payer, setPayer] = useState<FeePayer>("buyer");

  const p = Math.max(0, Number(price) || 0);
  const q = Math.max(0, Math.floor(Number(qty) || 0));
  const t = estimateTicket(p, payer);
  const inputCls =
    "mt-2 w-full rounded-xl bg-[#071912] border border-[#C8A96A]/30 focus:border-[#E8CB8A] outline-none px-4 py-3 text-white tabular-nums";

  return (
    <div className="rounded-2xl border border-[#C8A96A]/25 bg-[#0b2219] p-6 md:p-8">
      <span className="font-label text-[10px] uppercase tracking-[0.3em] text-[#C8A96A] font-bold">Calculator</span>
      <h3 className="mt-2 font-headline text-2xl text-white">Estimate Your Earnings</h3>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <label className="block">
          <span className="font-label text-[10px] uppercase tracking-[0.2em] text-white/85 font-bold">Ticket price ($)</span>
          <input type="number" inputMode="decimal" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} />
        </label>
        <label className="block">
          <span className="font-label text-[10px] uppercase tracking-[0.2em] text-white/85 font-bold">Tickets sold</span>
          <input type="number" inputMode="numeric" min={0} step={1} value={qty} onChange={(e) => setQty(e.target.value)} className={inputCls} />
        </label>
      </div>

      <div className="mt-5">
        <PayerToggle value={payer} onChange={setPayer} />
      </div>

      <div className="mt-5 divide-y divide-white/10">
        <Row label="Buyer pays per ticket" value={usd(t.buyerPays)} />
        <Row label="Gross sales" value={usd(t.buyerPays * q)} />
        <Row label="Tropica fee (5%)" value={usd(t.tropica * q)} />
        <Row label="Estimated Stripe fees" value={usd(t.stripe * q)} />
        <Row label="Estimated payout to you" value={usd(t.promoterGets * q)} strong />
      </div>
      <p className="mt-4 text-xs text-white/80 leading-relaxed">
        {payer === "buyer" ? "Fees are added at checkout so you keep your full ticket price." : "Fees are deducted from your ticket sales proceeds."}{" "}
        Estimates only, based on one ticket per order; actual Stripe fees can vary.
      </p>
    </div>
  );
};

export default function CreateEventLandingClient() {
  const links = useOrganizerLinks();

  return (
    <div className="min-h-screen bg-[#071912] text-[#E5E7EB] font-body selection:bg-[#C8A96A]/30 selection:text-[#C8A96A] overflow-x-hidden">
      <NavBar />

      {/* Hero */}
      <section className="relative min-h-[75vh] md:min-h-[85vh] flex items-center pt-24 pb-12 md:pt-32 md:pb-16">
        <Image src="/home/tropica-venue.jpg" alt="Tropica garden venue" fill priority className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071912]/95 via-[#071912]/80 to-[#071912]/40" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 md:px-12">
          <div className="max-w-2xl">
            <span className="font-label text-[10px] md:text-xs uppercase tracking-[0.3em] text-[#C8A96A] font-bold">
              Ticketing Platform by Tropica
            </span>
            <h1 className="mt-4 font-headline text-4xl sm:text-5xl md:text-7xl text-white leading-[1.05]">
              Create Events.
              <br />
              Sell Tickets.
              <br />
              <span className="italic text-[#E8CB8A]">Get Paid.</span>
            </h1>
            <div className="w-24 h-0.5 bg-[#C8A96A] my-5 md:my-8" />
            <p className="text-white/90 text-base md:text-xl leading-relaxed mb-3">
              Sell tickets to your event at any location — your own space, an affiliated venue, or Tropica.
            </p>
            <p className="text-[#E8CB8A] text-sm md:text-base font-semibold mb-7 md:mb-10">No venue booking required.</p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
              <NavSpinnerLink href={links.create} className={GOLD_BTN}>
                Create Your Event
              </NavSpinnerLink>
              <a href="#ticket-pricing" className={OUTLINE_BTN}>
                See Pricing
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How it works */}
      <section className="py-14 md:py-24 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto">
        <div className="text-center mb-10 md:mb-12">
          <h2 className="font-headline text-3xl md:text-5xl text-white">How It Works</h2>
          <div className="w-20 h-0.5 bg-[#C8A96A] mx-auto mt-5" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] gap-10 sm:gap-8 lg:gap-4 items-start">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="contents">
              <div className="text-center">
                <div className="flex items-center justify-center gap-4 mb-4">
                  <span className="w-9 h-9 rounded-full bg-[#C8A96A] text-[#0d1612] font-black flex items-center justify-center">{i + 1}</span>
                  <Icon className="w-10 h-10 text-[#E8CB8A]" strokeWidth={1.3} />
                </div>
                <h3 className="font-headline text-xl md:text-2xl text-white mb-2">{title}</h3>
                <p className="text-[15px] md:text-sm font-medium leading-relaxed text-white/90 max-w-xs mx-auto">{text}</p>
              </div>
              {i < STEPS.length - 1 && <ChevronRight className="hidden lg:block w-7 h-7 text-[#C8A96A]/70 mt-6" />}
            </div>
          ))}
        </div>
      </section>

      {/* 3. Pricing & ticketing fees */}
      <section id="ticket-pricing" className="scroll-mt-24 border-t border-[#C8A96A]/20 bg-[#0a1f17]">
        <div className="py-14 md:py-24 px-5 sm:px-8 md:px-12 max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className="font-label text-[10px] md:text-xs uppercase tracking-[0.3em] text-[#C8A96A] font-bold">Pricing &amp; Ticketing Fees</span>
            <h2 className="mt-3 font-headline text-3xl md:text-5xl text-white">
              Simple, Transparent <span className="italic text-[#E8CB8A]">Ticket Pricing</span>
            </h2>
            <div className="w-20 h-0.5 bg-[#C8A96A] mx-auto mt-5" />
            <p className="mt-8 font-headline text-4xl md:text-6xl text-[#E8CB8A]">
              Just 5% <span className="text-white text-2xl md:text-4xl">per paid ticket</span>
            </p>
            <p className="mt-2 font-label text-xs md:text-sm uppercase tracking-[0.25em] text-white/90 font-bold">+ Payment processing</p>
            <p className="mt-6 text-white/90 md:text-lg max-w-2xl mx-auto">
              Create events, sell tickets, manage attendees, and get paid through Tropica.
            </p>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4 max-w-4xl mx-auto mb-12 md:mb-16">
            {PRICING_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-3 text-white/80">
                <span className="mt-0.5 w-6 h-6 shrink-0 rounded-full bg-[#C8A96A]/15 border border-[#C8A96A]/40 flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 text-[#E8CB8A]" strokeWidth={3} />
                </span>
                <span className="text-sm md:text-base leading-relaxed">{point}</span>
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PricingExample />
            <FeeCalculator />
          </div>

        </div>
      </section>

      {/* 4. Platform features */}
      <section className="border-y border-[#C8A96A]/20 bg-[#0b2219]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 md:px-12 py-12 md:py-16">
          <h2 className="text-center font-headline text-3xl md:text-4xl text-white mb-8 md:mb-10">Platform Features</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 md:gap-8">
            {FEATURES.map(({ icon: Icon, title }) => (
              <div key={title} className="flex flex-col items-center text-center gap-3">
                <Icon className="w-9 h-9 shrink-0 text-[#C8A96A]" strokeWidth={1.4} />
                <span className="font-headline text-base md:text-lg text-white leading-snug">{title}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Choose your venue */}
      <section className="py-14 md:py-24 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto">
        <div className="text-center mb-10 md:mb-14">
          <h2 className="font-headline text-3xl md:text-5xl text-white">
            Choose Your <span className="italic text-[#E8CB8A]">Venue</span>
          </h2>
          <p className="mt-4 text-white/90 md:text-lg max-w-2xl mx-auto">
            Sell tickets for events at Tropica, one of our affiliated venues, or your own location.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
          {VENUES.map((v) => (
            <div key={v.title} className="group relative h-56 md:h-72 rounded-2xl overflow-hidden border border-[#C8A96A]/20">
              <Image src={v.img} alt={v.title} fill className="object-cover group-hover:scale-105 transition-transform duration-700" sizes="(min-width: 768px) 33vw, 100vw" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071912] via-[#071912]/40 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 text-center">
                <h3 className="font-headline italic text-2xl md:text-3xl text-white">{v.title}</h3>
                <div className="w-10 h-0.5 bg-[#C8A96A] mx-auto my-3" />
                <p className="text-sm text-white/90">{v.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. FAQ */}
      <section className="border-t border-[#C8A96A]/20 bg-[#0a1f17]">
        <div className="py-14 md:py-24 px-5 sm:px-8 md:px-12 max-w-3xl mx-auto">
          <h2 className="text-center font-headline text-3xl md:text-5xl text-white mb-10">
            Frequently Asked <span className="italic text-[#E8CB8A]">Questions</span>
          </h2>
          <div className="space-y-3">
            {FAQS.map(({ q, a }) => (
              <details key={q} className="group rounded-2xl border border-[#C8A96A]/20 bg-[#0b2219] open:border-[#C8A96A]/45">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-5 py-4 md:px-6 md:py-5 [&::-webkit-details-marker]:hidden">
                  <span className="font-headline text-base md:text-lg text-white">{q}</span>
                  <ChevronDown className="w-5 h-5 shrink-0 text-[#C8A96A] transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-5 pb-5 md:px-6 text-sm md:text-base text-white/90 leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Final call to action */}
      <section className="py-14 md:py-20 px-5 sm:px-8 md:px-12 max-w-4xl mx-auto text-center">
        <h2 className="font-headline text-3xl md:text-5xl text-white">
          Ready to <span className="italic text-[#E8CB8A]">Sell Tickets?</span>
        </h2>
        <p className="mt-4 mb-8 text-white/90 md:text-lg">Create your event in minutes and share your ticket link anywhere.</p>
        <div className="flex justify-center">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
            <NavSpinnerLink href={links.create} className={GOLD_BTN}>
              Create Your Event
            </NavSpinnerLink>
            <NavSpinnerLink href={links.login} className={OUTLINE_BTN}>
              Organizer Login
            </NavSpinnerLink>
          </div>
        </div>
        <p className="mt-8 text-xs text-white/80">
          For promoters, businesses, independent organizers and private hosts. Questions?{" "}
          <a href="mailto:events@tropica.nyc" className="text-[#E0C68E] hover:underline">
            events@tropica.nyc
          </a>
        </p>
      </section>

      <Footer showCta={false} />
    </div>
  );
}
