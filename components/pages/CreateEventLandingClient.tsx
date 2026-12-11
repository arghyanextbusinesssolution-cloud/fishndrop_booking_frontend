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
 *
 * Palette: deep green (brand, primary buttons, feature band), warm cream #F7F1E6 and soft beige #E8DDCA
 * (alternating light sections, dark text), muted gold #C5A46D (sparing accents only).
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
  { icon: Wallet, title: "Receive Payouts", text: "Connect Stripe once — ticket sales go to your Stripe account and Stripe pays out to your bank." }
];

/* ---------- Tropica vs. Eventbrite vs. POSH ----------
 * true = available now (green check). Strings are shown as neutral text — never red X marks.
 * Only mark a Tropica feature true once it actually works; use "Coming soon" / "Planned" until then.
 * Competitor wording is deliberately neutral; re-check it against their official sites before changing it. */
type CompareCell = true | string;
const COMPETITORS = ["Eventbrite", "POSH"] as const;
const COMPARISON: { feature: string; tropica: CompareCell; others: [CompareCell, CompareCell] }[] = [
  // Tropica advantages first…
  { feature: "Access to a physical event venue", tropica: true, others: ["Not a core service", "Not a core service"] },
  { feature: "Access to partner venues", tropica: true, others: ["Not a core service", "Not a core service"] },
  { feature: "DJs, chefs, and photographers marketplace", tropica: true, others: ["Not a core service", "Not a core service"] },
  { feature: "Personalized local promoter support", tropica: true, others: ["Platform support", "Promoter support"] },
  { feature: "NYC-focused venue and event ecosystem", tropica: true, others: ["Broader marketplace", "Broader marketplace"] },
  // …then the features every platform has
  { feature: "Online ticket sales", tropica: true, others: [true, true] },
  { feature: "Free event RSVPs", tropica: true, others: [true, true] },
  { feature: "QR-code ticketing", tropica: true, others: [true, true] },
  { feature: "Event management", tropica: true, others: [true, true] }
];

const SELLING_POINTS = [
  { title: "Everything in One Place", text: "Create your event, manage RSVPs, sell tickets, and explore venue options through Tropica." },
  { title: "Your Event. Your Way.", text: "Host your event at your own location or explore Tropica's Brooklyn event space and future partner venues." },
  {
    title: "Built for Independent Promoters",
    text: "Whether you're organizing a birthday celebration, networking event, party, or ticketed experience, Tropica is building tools to help you grow."
  }
];

const CompareValue = ({ value, highlight }: { value: CompareCell; highlight?: boolean }) =>
  value === true ? (
    <span className="inline-flex w-7 h-7 rounded-full bg-[#1F6B4A] items-center justify-center" aria-label="Included">
      <Check className="w-4 h-4 text-white" strokeWidth={3} />
    </span>
  ) : (
    <span
      className={
        highlight
          ? "inline-block rounded-full bg-[#1F6B4A]/10 border border-[#1F6B4A]/30 px-3 py-1 font-label text-[10px] uppercase tracking-[0.15em] font-black text-[#1F6B4A]"
          : "text-sm text-[#4A564F]"
      }
    >
      {value}
    </span>
  );

const ComparisonSection = ({ createHref }: { createHref: string }) => (
  <section className="bg-[#EFE6D6] border-y border-[#C5A46D]/30">
    <div className="py-14 md:py-24 px-5 sm:px-8 md:px-12 max-w-6xl mx-auto">
      <div className="text-center mb-10 md:mb-14">
        <span className={EYEBROW}>More Than Ticketing. Your Complete Event Partner.</span>
        <h2 className="mt-3 font-headline text-3xl md:text-5xl text-[#0F2D24]">
          Why Choose Tropica Over <span className="italic">Eventbrite or POSH?</span>
        </h2>
        <div className={GOLD_RULE} />
        <p className="mt-6 text-[#3A4740] md:text-lg max-w-2xl mx-auto">
          Tropica brings ticketing, RSVPs, venue access, and event planning resources together in one place.
        </p>
      </div>

      {/* Desktop / tablet: table with the Tropica column highlighted */}
      <div className="hidden md:block rounded-2xl border border-[#C5A46D]/40 bg-[#F7F1E6] shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-[#0F2D24]/10">
              <th className="px-6 py-5 font-label text-[11px] uppercase tracking-[0.2em] text-[#8A6A33] font-bold">Features</th>
              <th className="px-6 py-5 text-center bg-[#1F6B4A]/10 font-headline text-xl text-[#0F2D24]">Tropica</th>
              {COMPETITORS.map((c) => (
                <th key={c} className="px-6 py-5 text-center font-headline text-lg text-[#3A4740]">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0F2D24]/10">
            {COMPARISON.map(({ feature, tropica, others }) => (
              <tr key={feature}>
                <td className="px-6 py-4 text-[15px] font-medium text-[#0F2D24]">{feature}</td>
                <td className="px-6 py-4 text-center bg-[#1F6B4A]/10">
                  <CompareValue value={tropica} highlight />
                </td>
                {others.map((v, i) => (
                  <td key={COMPETITORS[i]} className="px-6 py-4 text-center">
                    <CompareValue value={v} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: one stacked card per feature */}
      <div className="md:hidden space-y-3">
        {COMPARISON.map(({ feature, tropica, others }) => (
          <div key={feature} className="rounded-2xl border border-[#C5A46D]/40 bg-[#F7F1E6] p-4 shadow-sm">
            <h3 className="font-headline text-lg text-[#0F2D24] mb-3">{feature}</h3>
            <div className="flex items-center justify-between gap-3 rounded-xl bg-[#1F6B4A]/10 px-3 py-2.5">
              <span className="font-label text-[11px] uppercase tracking-[0.2em] font-black text-[#0F2D24]">Tropica</span>
              <CompareValue value={tropica} highlight />
            </div>
            {others.map((v, i) => (
              <div key={COMPETITORS[i]} className="flex items-center justify-between gap-3 px-3 py-2.5">
                <span className="font-label text-[11px] uppercase tracking-[0.2em] font-bold text-[#4A564F]">{COMPETITORS[i]}</span>
                <CompareValue value={v} />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="mt-8 md:mt-10 flex justify-center">
        <NavSpinnerLink href={createHref} className={GREEN_BTN}>
          Create Your Event
        </NavSpinnerLink>
      </div>

      <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
        {SELLING_POINTS.map(({ title, text }) => (
          <div key={title} className={CARD}>
            <div className="w-10 h-0.5 bg-[#1F6B4A] mb-4" />
            <h3 className="font-headline text-xl md:text-2xl text-[#0F2D24] mb-2">{title}</h3>
            <p className="text-[15px] md:text-sm font-medium leading-relaxed text-[#3A4740]">{text}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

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
    q: "How do I connect Stripe and get paid?",
    a: "After you sign up, you connect a Stripe account from your organizer dashboard — it takes a few minutes. Each ticket sale goes to your Stripe account, and Stripe sends the money to your bank on its payout schedule, usually within a few business days. Your first payout can take a little longer while Stripe verifies your account."
  },
  {
    q: "What about refunds or a canceled event?",
    a: "Email our team at events@tropica.nyc and we'll help you handle refunds and cancellations for your event."
  }
];

/* ---------- Palette ---------- */

/** Primary button on light sections — deep green against cream. */
const GREEN_BTN = `w-full sm:w-auto text-center rounded-full bg-[#0F2D24] text-[#F7F1E6] px-8 py-4 font-label text-xs uppercase tracking-[0.2em] font-black shadow-lg shadow-[#0F2D24]/25 hover:bg-[#16402F] hover:scale-[1.02] transition-all`;
/** Secondary button on light sections. */
const GREEN_OUTLINE_BTN = `w-full sm:w-auto text-center rounded-full border-2 border-[#0F2D24] text-[#0F2D24] px-8 py-4 font-label text-xs uppercase tracking-[0.2em] font-black hover:bg-[#0F2D24]/5 transition-all`;
/** Primary button on the dark hero photo. */
const GOLD_BTN =
  "w-full sm:w-auto text-center rounded-full bg-[#C5A46D] text-[#0F2D24] px-8 py-4 font-label text-xs uppercase tracking-[0.2em] font-black shadow-xl shadow-black/30 hover:bg-[#D2B37E] hover:scale-[1.02] transition-all";
/** Secondary button on the dark hero photo. */
const LIGHT_OUTLINE_BTN =
  "w-full sm:w-auto text-center rounded-full border-2 border-[#F7F1E6]/80 text-[#F7F1E6] px-8 py-4 font-label text-xs uppercase tracking-[0.2em] font-black hover:bg-white/10 transition-all";

/** Small section label on light backgrounds (darkened gold so it stays readable on cream/beige). */
const EYEBROW = "font-label text-[10px] md:text-xs uppercase tracking-[0.3em] text-[#8A6A33] font-bold";
const GOLD_RULE = "w-20 h-0.5 bg-[#C5A46D] mx-auto mt-5";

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
  "Connect your Stripe account to receive payouts to your bank, on Stripe's payout schedule."
];

const Row = ({ label, value, strong }: { label: string; value: string; strong?: boolean }) => (
  <div className={`flex items-center justify-between gap-4 py-2.5 ${strong ? "text-[#0F2D24] font-semibold" : "text-[#2E3A33]"}`}>
    <span className="text-sm">{label}</span>
    <span className={strong ? "font-headline text-lg text-[#0F2D24] tabular-nums" : "text-sm tabular-nums"}>{value}</span>
  </div>
);

const PAYER_OPTIONS: ReadonlyArray<readonly [FeePayer, string]> = [
  ["buyer", "Buyer Pays Fees"],
  ["promoter", "Promoter Pays Fees"]
];

const PayerToggle = ({ value, onChange }: { value: FeePayer; onChange: (v: FeePayer) => void }) => (
  <div role="radiogroup" aria-label="Who pays the fees" className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#E8DDCA]/70 border border-[#0F2D24]/15">
    {PAYER_OPTIONS.map(([key, label]) => (
      <button
        key={key}
        type="button"
        role="radio"
        aria-checked={value === key}
        onClick={() => onChange(key)}
        className={`rounded-full px-3 py-2.5 font-label text-[10px] sm:text-[11px] uppercase tracking-[0.15em] font-black transition-all ${
          value === key ? "bg-[#0F2D24] text-[#F7F1E6] shadow-md" : "text-[#0F2D24]/75 hover:text-[#0F2D24]"
        }`}
      >
        {label}
      </button>
    ))}
  </div>
);

const CARD = "rounded-2xl border border-[#C5A46D]/40 bg-[#F7F1E6] p-6 md:p-8 shadow-sm";

const PricingExample = () => {
  const promoter = estimateTicket(50, "promoter");
  const buyer = estimateTicket(50, "buyer");
  return (
    <div className={CARD}>
      <span className={EYEBROW}>Example</span>
      <h3 className="mt-2 font-headline text-2xl text-[#0F2D24]">One $50 Ticket</h3>
      <div className="mt-5 divide-y divide-[#0F2D24]/10">
        <Row label="Ticket price" value={usd(50)} />
        <Row label="Tropica fee (5%)" value={usd(promoter.tropica)} />
        <Row label="Estimated Stripe fee (2.9% + $0.30)" value={usd(promoter.stripe)} />
        <Row label="Total estimated fees" value={usd(promoter.fees)} strong />
      </div>
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl bg-white/70 border border-[#0F2D24]/10 p-4">
          <p className="font-label text-[10px] uppercase tracking-[0.2em] text-[#8A6A33] font-bold">Promoter pays fees</p>
          <p className="mt-2 text-sm text-[#2E3A33]">
            Buyer pays {usd(50)}. You receive about <span className="text-[#0F2D24] font-bold">{usd(promoter.promoterGets)}</span>.
          </p>
        </div>
        <div className="rounded-xl bg-white/70 border border-[#0F2D24]/10 p-4">
          <p className="font-label text-[10px] uppercase tracking-[0.2em] text-[#8A6A33] font-bold">Buyer pays fees</p>
          <p className="mt-2 text-sm text-[#2E3A33]">
            Buyer pays about {usd(buyer.buyerPays)}. You receive the full <span className="text-[#0F2D24] font-bold">{usd(50)}</span>.
          </p>
        </div>
      </div>
      <p className="mt-4 text-xs text-[#4A564F] leading-relaxed">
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
    "mt-2 w-full rounded-xl bg-white border border-[#0F2D24]/20 focus:border-[#0F2D24] focus:ring-2 focus:ring-[#C5A46D]/40 outline-none px-4 py-3 text-[#0F2D24] tabular-nums";

  return (
    <div className={CARD}>
      <span className={EYEBROW}>Calculator</span>
      <h3 className="mt-2 font-headline text-2xl text-[#0F2D24]">Estimate Your Earnings</h3>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <label className="block">
          <span className="font-label text-[10px] uppercase tracking-[0.2em] text-[#2E3A33] font-bold">Ticket price ($)</span>
          <input type="number" inputMode="decimal" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} />
        </label>
        <label className="block">
          <span className="font-label text-[10px] uppercase tracking-[0.2em] text-[#2E3A33] font-bold">Tickets sold</span>
          <input type="number" inputMode="numeric" min={0} step={1} value={qty} onChange={(e) => setQty(e.target.value)} className={inputCls} />
        </label>
      </div>

      <div className="mt-5">
        <PayerToggle value={payer} onChange={setPayer} />
      </div>

      <div className="mt-5 divide-y divide-[#0F2D24]/10">
        <Row label="Buyer pays per ticket" value={usd(t.buyerPays)} />
        <Row label="Gross sales" value={usd(t.buyerPays * q)} />
        <Row label="Tropica fee (5%)" value={usd(t.tropica * q)} />
        <Row label="Estimated Stripe fees" value={usd(t.stripe * q)} />
        <Row label="Estimated payout to you" value={usd(t.promoterGets * q)} strong />
      </div>
      <p className="mt-4 text-xs text-[#4A564F] leading-relaxed">
        {payer === "buyer" ? "Fees are added at checkout so you keep your full ticket price." : "Fees are deducted from your ticket sales proceeds."}{" "}
        Estimates only, based on one ticket per order; actual Stripe fees can vary.
      </p>
    </div>
  );
};

export default function CreateEventLandingClient() {
  const links = useOrganizerLinks();

  return (
    <div className={`min-h-screen bg-[#F7F1E6] text-[#2E3A33] font-body selection:bg-[#C5A46D]/30 selection:text-[#0F2D24] overflow-x-hidden`}>
      <NavBar />

      {/* 1. Hero — photo with deep green overlay */}
      <section className="relative min-h-[75vh] md:min-h-[85vh] flex items-center pt-24 pb-12 md:pt-32 md:pb-16">
        <Image src="/home/tropica-venue.jpg" alt="Tropica garden venue" fill priority className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A2019]/95 via-[#0A2019]/80 to-[#0A2019]/40" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 md:px-12">
          <div className="max-w-2xl">
            <span className="font-label text-[10px] md:text-xs uppercase tracking-[0.3em] text-[#C5A46D] font-bold">Ticketing Platform by Tropica</span>
            <h1 className="mt-4 font-headline text-4xl sm:text-5xl md:text-7xl text-white leading-[1.05]">
              Create Events.
              <br />
              Sell Tickets.
              <br />
              <span className="italic text-[#D9BC86]">Get Paid.</span>
            </h1>
            <div className="w-24 h-0.5 bg-[#C5A46D] my-5 md:my-8" />
            <p className="text-white/95 text-base md:text-xl leading-relaxed mb-3">
              Sell tickets to your event at any location — your own space, an affiliated venue, or Tropica.
            </p>
            <p className="text-[#D9BC86] text-sm md:text-base font-semibold mb-7 md:mb-10">No venue booking required.</p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
              <NavSpinnerLink href={links.create} className={GOLD_BTN}>
                Create Your Event
              </NavSpinnerLink>
              <a href="#ticket-pricing" className={LIGHT_OUTLINE_BTN}>
                See Pricing
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How it works — warm cream */}
      <section className={`bg-[#F7F1E6]`}>
        <div className="py-14 md:py-24 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto">
          <div className="text-center mb-10 md:mb-12">
            <h2 className="font-headline text-3xl md:text-5xl text-[#0F2D24]">How It Works</h2>
            <div className={GOLD_RULE} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] gap-10 sm:gap-8 lg:gap-4 items-start">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="contents">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <span className="w-9 h-9 rounded-full bg-[#0F2D24] text-[#F7F1E6] font-black flex items-center justify-center">{i + 1}</span>
                    <Icon className="w-10 h-10 text-[#A8874F]" strokeWidth={1.4} />
                  </div>
                  <h3 className="font-headline text-xl md:text-2xl text-[#0F2D24] mb-2">{title}</h3>
                  <p className="text-[15px] md:text-sm font-medium leading-relaxed text-[#3A4740] max-w-xs mx-auto">{text}</p>
                </div>
                {i < STEPS.length - 1 && <ChevronRight className="hidden lg:block w-7 h-7 text-[#C5A46D] mt-6" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2b. Tropica vs. Eventbrite vs. POSH */}
      <ComparisonSection createHref={links.create} />

      {/* 3. Pricing & ticketing fees — soft beige */}
      <section id="ticket-pricing" className={`scroll-mt-24 bg-[#E8DDCA]`}>
        <div className="py-14 md:py-24 px-5 sm:px-8 md:px-12 max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className={EYEBROW}>Pricing &amp; Ticketing Fees</span>
            <h2 className="mt-3 font-headline text-3xl md:text-5xl text-[#0F2D24]">
              Simple, Transparent <span className="italic">Ticket Pricing</span>
            </h2>
            <div className={GOLD_RULE} />
            <p className="mt-8 font-headline text-4xl md:text-6xl text-[#0F2D24]">
              Just 5% <span className="text-[#3A4740] text-2xl md:text-4xl">per paid ticket</span>
            </p>
            <p className="mt-2 font-label text-xs md:text-sm uppercase tracking-[0.25em] text-[#8A6A33] font-bold">+ Payment processing</p>
            <p className="mt-6 text-[#3A4740] md:text-lg max-w-2xl mx-auto">
              Create events, sell tickets, manage attendees, and get paid through Tropica.
            </p>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4 max-w-4xl mx-auto mb-12 md:mb-16">
            {PRICING_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-3 text-[#2E3A33]">
                <span className="mt-0.5 w-6 h-6 shrink-0 rounded-full bg-[#0F2D24] flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 text-[#F7F1E6]" strokeWidth={3} />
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

      {/* 4. Platform features — deep green band */}
      <section className={`bg-[#0F2D24]`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 md:px-12 py-12 md:py-16">
          <h2 className="text-center font-headline text-3xl md:text-4xl text-[#F7F1E6] mb-8 md:mb-10">Platform Features</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 md:gap-8">
            {FEATURES.map(({ icon: Icon, title }) => (
              <div key={title} className="flex flex-col items-center text-center gap-3">
                <Icon className="w-9 h-9 shrink-0 text-[#C5A46D]" strokeWidth={1.4} />
                <span className="font-headline text-base md:text-lg text-[#F7F1E6] leading-snug">{title}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Choose your venue — warm cream */}
      <section className={`bg-[#F7F1E6]`}>
        <div className="py-14 md:py-24 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto">
          <div className="text-center mb-10 md:mb-14">
            <h2 className="font-headline text-3xl md:text-5xl text-[#0F2D24]">
              Choose Your <span className="italic">Venue</span>
            </h2>
            <div className={GOLD_RULE} />
            <p className="mt-5 text-[#3A4740] md:text-lg max-w-2xl mx-auto">
              Sell tickets for events at Tropica, one of our affiliated venues, or your own location.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
            {VENUES.map((v) => (
              <div key={v.title} className="group relative h-56 md:h-72 rounded-2xl overflow-hidden border border-[#C5A46D]/40 shadow-md">
                <Image src={v.img} alt={v.title} fill className="object-cover group-hover:scale-105 transition-transform duration-700" sizes="(min-width: 768px) 33vw, 100vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A2019] via-[#0A2019]/45 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-6 text-center">
                  <h3 className="font-headline italic text-2xl md:text-3xl text-white">{v.title}</h3>
                  <div className="w-10 h-0.5 bg-[#C5A46D] mx-auto my-3" />
                  <p className="text-sm text-white/95">{v.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FAQ — soft beige */}
      <section className={`bg-[#E8DDCA]`}>
        <div className="py-14 md:py-24 px-5 sm:px-8 md:px-12 max-w-3xl mx-auto">
          <h2 className="text-center font-headline text-3xl md:text-5xl text-[#0F2D24]">
            Frequently Asked <span className="italic">Questions</span>
          </h2>
          <div className={`${GOLD_RULE} mb-10`} />
          <div className="space-y-3">
            {FAQS.map(({ q, a }) => (
              <details key={q} className="group rounded-2xl border border-[#C5A46D]/40 bg-[#F7F1E6] open:border-[#0F2D24]/30 open:shadow-sm">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-5 py-4 md:px-6 md:py-5 [&::-webkit-details-marker]:hidden">
                  <span className="font-headline text-base md:text-lg text-[#0F2D24]">{q}</span>
                  <ChevronDown className="w-5 h-5 shrink-0 text-[#0F2D24] transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-5 pb-5 md:px-6 text-sm md:text-base text-[#3A4740] leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Final call to action — deep green button on warm cream */}
      <section className={`bg-[#F7F1E6]`}>
        <div className="py-14 md:py-20 px-5 sm:px-8 md:px-12 max-w-4xl mx-auto text-center">
          <h2 className="font-headline text-3xl md:text-5xl text-[#0F2D24]">
            Ready to Create Your <span className="italic">Next Event?</span>
          </h2>
          <p className="mt-4 mb-8 text-[#3A4740] md:text-lg">
            From your first RSVP to your final ticket sale, Tropica is here to help you bring your event to life.
          </p>
          <div className="flex justify-center">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
              <NavSpinnerLink href={links.create} className={GREEN_BTN}>
                Create Your Event
              </NavSpinnerLink>
              <NavSpinnerLink href={links.login} className={GREEN_OUTLINE_BTN}>
                Organizer Login
              </NavSpinnerLink>
            </div>
          </div>
          <p className="mt-8 text-xs text-[#4A564F]">
            For promoters, businesses, independent organizers and private hosts. Questions?{" "}
            <a href="mailto:events@tropica.nyc" className="text-[#0F2D24] font-semibold underline-offset-2 hover:underline">
              events@tropica.nyc
            </a>
          </p>
        </div>
      </section>

      <Footer showCta={false} />
    </div>
  );
}
