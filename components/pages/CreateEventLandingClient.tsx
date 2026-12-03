"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { CalendarPlus, Link2, Users, Ticket, QrCode, BarChart3, CreditCard, ChevronRight } from "lucide-react";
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
  { title: "Your Own Venue", text: "Any address — you bring the place, we run the tickets.", img: "/home/tropica-neon-window.jpg" }
];

const FEATURES = [
  { icon: Ticket, title: "Paid Tickets & Free RSVPs" },
  { icon: QrCode, title: "Secure QR Tickets" },
  { icon: BarChart3, title: "Sales & Attendee Dashboard" },
  { icon: CreditCard, title: "Stripe Payouts" }
];

const STEPS = [
  { icon: CalendarPlus, title: "Create Your Event", text: "Add your event details, choose your venue, and set ticket or RSVP options." },
  { icon: Link2, title: "Share Your Link", text: "Get a custom event link to promote and sell tickets." },
  { icon: Users, title: "Welcome Your Guests", text: "Check in with secure QR tickets and manage your attendees with ease." }
];

const CtaButtons = ({ create, login }: { create: string; login: string }) => (
  <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
    <NavSpinnerLink
      href={create}
      className="w-full sm:w-auto text-center rounded-full bg-gradient-to-br from-[#C8A96A] via-[#E8CB8A] to-[#C8A96A] text-[#0d1612] px-8 py-4 font-label text-xs uppercase tracking-[0.2em] font-black shadow-xl shadow-[#C8A96A]/20 hover:scale-[1.02] transition-all"
    >
      Create Your Event
    </NavSpinnerLink>
    <NavSpinnerLink
      href={login}
      className="w-full sm:w-auto text-center rounded-full border-2 border-[#C8A96A]/80 text-[#E8CB8A] px-8 py-4 font-label text-xs uppercase tracking-[0.2em] font-black hover:bg-[#C8A96A]/10 hover:border-[#E8CB8A] transition-all"
    >
      Organizer Login
    </NavSpinnerLink>
  </div>
);

export default function CreateEventLandingClient() {
  const links = useOrganizerLinks();

  return (
    <div className="min-h-screen bg-[#071912] text-[#E5E7EB] font-body selection:bg-[#C8A96A]/30 selection:text-[#C8A96A] overflow-x-hidden">
      <NavBar />

      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center pt-28 pb-16 md:pt-32">
        <Image src="/home/tropica-venue.jpg" alt="Tropica garden venue" fill priority className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071912]/95 via-[#071912]/75 to-[#071912]/30" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 md:px-12">
          <div className="max-w-2xl">
            <span className="font-label text-[10px] md:text-xs uppercase tracking-[0.3em] text-[#C8A96A] font-bold">
              Events &amp; Ticketing by Tropica
            </span>
            <h1 className="mt-4 font-headline text-4xl sm:text-5xl md:text-7xl text-white leading-[1.05]">
              Your Event. Your Venue.
              <br />
              <span className="italic text-[#E8CB8A]">Your Audience.</span>
            </h1>
            <div className="w-24 h-0.5 bg-[#C8A96A] my-6 md:my-8" />
            <p className="text-white/85 text-base md:text-xl leading-relaxed mb-8 md:mb-10">
              Create, manage, and sell tickets to your events — all in one place with Tropica.
            </p>
            <CtaButtons {...links} />
          </div>
        </div>
      </section>

      {/* Host your event, your way */}
      <section className="py-16 md:py-24 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto">
        <div className="text-center mb-10 md:mb-14">
          <h2 className="font-headline text-3xl md:text-5xl text-white">
            Host Your Event, <span className="italic text-[#E8CB8A]">Your Way</span>
          </h2>
          <p className="mt-4 text-white/70 md:text-lg max-w-2xl mx-auto">
            Create and sell tickets for events at Tropica, one of our affiliated venues, or your own location.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
          {VENUES.map((v) => (
            <div key={v.title} className="group relative h-64 md:h-72 rounded-2xl overflow-hidden border border-[#C8A96A]/20">
              <Image src={v.img} alt={v.title} fill className="object-cover group-hover:scale-105 transition-transform duration-700" sizes="(min-width: 768px) 33vw, 100vw" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071912] via-[#071912]/40 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 text-center">
                <h3 className="font-headline italic text-2xl md:text-3xl text-white">{v.title}</h3>
                <div className="w-10 h-0.5 bg-[#C8A96A] mx-auto my-3" />
                <p className="text-sm text-white/75">{v.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature strip */}
      <section className="border-y border-[#C8A96A]/20 bg-[#0b2219]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 md:px-12 py-10 grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {FEATURES.map(({ icon: Icon, title }) => (
            <div key={title} className="flex items-center gap-4">
              <Icon className="w-9 h-9 shrink-0 text-[#C8A96A]" strokeWidth={1.4} />
              <span className="font-headline text-base md:text-lg text-white leading-snug">{title}</span>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 md:py-24 px-5 sm:px-8 md:px-12 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-headline text-3xl md:text-5xl text-white">How It Works</h2>
          <div className="w-20 h-0.5 bg-[#C8A96A] mx-auto mt-5" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] gap-10 md:gap-4 items-start">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="contents">
              <div className="text-center">
                <div className="flex items-center justify-center gap-4 mb-4">
                  <span className="w-9 h-9 rounded-full bg-[#C8A96A] text-[#0d1612] font-black flex items-center justify-center">{i + 1}</span>
                  <Icon className="w-10 h-10 text-[#E8CB8A]" strokeWidth={1.3} />
                </div>
                <h3 className="font-headline text-xl md:text-2xl text-white mb-2">{title}</h3>
                <p className="text-sm text-white/70 max-w-xs mx-auto">{text}</p>
              </div>
              {i < STEPS.length - 1 && <ChevronRight className="hidden md:block w-7 h-7 text-[#C8A96A]/70 mt-6" />}
            </div>
          ))}
        </div>
        <div className="mt-14 flex justify-center">
          <CtaButtons {...links} />
        </div>
        <p className="mt-8 text-center text-xs text-white/50">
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
