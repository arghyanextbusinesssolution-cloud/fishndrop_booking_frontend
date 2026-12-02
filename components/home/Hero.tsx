"use client";

import React, { useEffect, useState } from 'react';
import { CalendarHeart, Ticket } from 'lucide-react';
import { NavSpinnerLink } from '@/components/shared/NavSpinnerLink';
import { useAuthStore } from '@/store/authStore';

/** Promoters go straight to the event form; everyone else starts by registering as a promoter. */
const useCreateEventHref = () => {
    const role = useAuthStore((s) => s.user?.role);
    const [href, setHref] = useState('/promoter/register');
    // Resolved after mount so the server and first client render match
    useEffect(() => setHref(role === 'promoter' ? '/promoter/events/new' : '/promoter/register'), [role]);
    return href;
};

interface HeroProps {
    onTableReservationClick?: () => void;
}

export const Hero = ({ onTableReservationClick }: HeroProps) => {
    const createEventHref = useCreateEventHref();
    return (
        <section className="relative w-full min-h-screen flex items-center justify-center overflow-hidden pt-24 md:pt-32 pb-24">
            {/* Background Media */}
            <div className="absolute inset-0 z-0">
                <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover brightness-[0.5]"
                >
                    <source src="/banner_video.mp4" type="video/mp4" />
                    <img
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBSXkv1bUTfT0-n4B887NnK9lcdaAiQyHPUtwpI2g6sJ0UQBso7OcEN2Dg3borLpRXTCX2tJ-QL503TjPzXaaN4Z6fFCSUQ-Dr3HOAJsaVPtXr4cT5ZEfkq-P4ymleX1dq06oIwT4y_m3FyXZJrO8OfUo3fYpHWFs-NeCormJTzH7wip230wKeAzC5uLw5oIT9-3tMWHffcAe8evlWkHjo1MRqSZZHcn695Ha5hmSI21seRVrl4KiuT-H_og6c0QrVR_ssiG2g3Oxo"
                        alt="Tropica Sanctuary Banner"
                        className="w-full h-full object-cover"
                    />
                </video>
                <div className="absolute inset-0 bg-black/40" />
            </div>

            {/* Content */}
            <div className="relative z-10 text-center px-4 max-w-5xl mt-12 md:mt-0">
                <h1 className="font-headline text-4xl md:text-8xl text-[#C8A96A] mb-4 md:mb-6 leading-tight animate-fade-in-up">
                    Your Private <br />
                    <span className="italic">Garden Sanctuary</span>
                </h1>
                <p className="font-body text-[#C8A96A]/90 text-sm md:text-xl mb-8 md:mb-10 max-w-2xl mx-auto italic animate-fade-in-up delay-200 px-4">
                    Book the whole venue for your private celebration, or create your own event and sell tickets.
                </p>

                {/* The two main choices: private venue booking vs. public ticketed event */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 w-full max-w-3xl mx-auto px-2 mb-5 md:mb-6 animate-fade-in-up delay-300 text-left">
                    <NavSpinnerLink
                        href="/book-venue"
                        className="group rounded-2xl bg-gradient-to-br from-[#C8A96A] via-[#E8CB8A] to-[#C8A96A] text-[#0d1612] p-5 md:p-6 shadow-xl shadow-[#C8A96A]/25 hover:scale-[1.02] transition-all"
                    >
                        <span className="flex items-center gap-2 font-label text-xs md:text-sm uppercase tracking-[0.18em] font-black">
                            <CalendarHeart className="w-5 h-5" /> Book an event space
                        </span>
                        <span className="block mt-2 text-xs md:text-sm font-semibold leading-snug">
                            Private party at Tropica · $800 for 5 hours · $300 deposit
                        </span>
                        <span className="block mt-1 text-[11px] md:text-xs opacity-75 leading-snug">
                            Up to 25 seated or 50 standing, with private QR invitations for your guests.
                        </span>
                    </NavSpinnerLink>
                    <NavSpinnerLink
                        href={createEventHref}
                        className="group rounded-2xl border-2 border-[#C8A96A]/70 bg-black/45 backdrop-blur-sm text-white p-5 md:p-6 hover:bg-black/60 hover:border-[#E8CB8A] hover:scale-[1.02] transition-all"
                    >
                        <span className="flex items-center gap-2 font-label text-xs md:text-sm uppercase tracking-[0.18em] font-black text-[#E8CB8A]">
                            <Ticket className="w-5 h-5" /> Create an event / sell tickets
                        </span>
                        <span className="block mt-2 text-xs md:text-sm font-semibold leading-snug text-white/90">
                            For promoters &amp; public events · host at Tropica or your own location
                        </span>
                        <span className="block mt-1 text-[11px] md:text-xs text-white/60 leading-snug">
                            Ticket link to share, sales &amp; attendee dashboard, QR check-in.
                        </span>
                    </NavSpinnerLink>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4 animate-fade-in-up delay-500 w-full max-w-3xl mx-auto px-2">
                    <NavSpinnerLink
                        href="/book-tour"
                        className="w-full sm:w-auto border border-white/20 hover:border-[#C8A96A]/50 text-white/80 hover:text-white px-7 md:px-8 py-4 rounded-full font-label text-[10px] md:text-xs uppercase tracking-[0.2em] font-bold hover:bg-white/10 transition-all font-body text-center backdrop-blur-sm"
                    >
                        BOOK A TOUR
                    </NavSpinnerLink>
                    <NavSpinnerLink
                        href="/gallery"
                        className="w-full sm:w-auto border border-white/20 hover:border-[#C8A96A]/50 text-white/80 hover:text-white px-7 md:px-8 py-4 rounded-full font-label text-[10px] md:text-xs uppercase tracking-[0.2em] font-bold hover:bg-white/10 transition-all font-body text-center backdrop-blur-sm"
                    >
                        OUR GALLERY
                    </NavSpinnerLink>
                </div>
            </div>

            {/* Scroll Indicator */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40 animate-bounce">
                <span className="font-label text-[8px] uppercase tracking-[0.3em] text-[#C8A96A]">Scroll</span>
                <div className="w-[1px] h-12 bg-gradient-to-b from-[#C8A96A] to-transparent" />
            </div>
        </section>
    );
};
