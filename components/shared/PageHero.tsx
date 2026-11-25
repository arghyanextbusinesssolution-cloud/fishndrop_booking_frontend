"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

interface PageHeroProps {
  /** Small pill label above the title, e.g. "The Story of Tropica" */
  eyebrow: string;
  /** Material Symbols icon name shown in the pill */
  eyebrowIcon?: string;
  /** First (upright) line of the headline */
  title: ReactNode;
  /** Second (italic) line of the headline */
  titleItalic?: ReactNode;
  subtitle?: ReactNode;
  image?: string;
  imageAlt?: string;
  /** Page background the hero fades into at the bottom */
  fadeTo?: string;
  /** Extra content under the subtitle (search bar, buttons…) */
  children?: ReactNode;
}

/** Full-bleed photo header used by About, Events and Blog. */
export function PageHero({
  eyebrow,
  eyebrowIcon = "spa",
  title,
  titleItalic,
  subtitle,
  image = "/venue_ambience.jpg",
  imageAlt = "Tropica Sanctuary Ambience",
  fadeTo = "#071912",
  children
}: PageHeroProps) {
  return (
    <section className="relative w-full min-h-[75vh] flex items-center justify-center pt-28 md:pt-36 pb-20 px-4 overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Image
          src={image}
          alt={imageAlt}
          fill
          // Uploaded covers can come from any host; only local files go through the optimizer
          unoptimized={/^https?:\/\//i.test(image)}
          className="object-cover brightness-[0.35] scale-105"
          priority
        />
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(to bottom, ${fadeTo}cc, ${fadeTo}99, ${fadeTo})` }}
        />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#C8A96A]/10 blur-[130px] rounded-full pointer-events-none" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="inline-flex items-center gap-2 border border-[#C8A96A]/35 bg-[#C8A96A]/10 px-4 py-1.5 rounded-full mb-6 backdrop-blur-md"
        >
          <span className="material-symbols-outlined text-[#E5C77A] text-sm">{eyebrowIcon}</span>
          <span className="font-label text-[10px] md:text-xs uppercase tracking-[0.25em] text-[#E5C77A] font-bold">
            {eyebrow}
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className={`font-headline text-[#C8A96A] leading-[1.1] mb-6 ${
            typeof title === "string" && title.length > 40
              ? "text-3xl sm:text-5xl md:text-6xl"
              : "text-4xl sm:text-6xl md:text-7xl"
          }`}
        >
          {title}
          {titleItalic && (
            <>
              <br />
              <span className="italic font-light">{titleItalic}</span>
            </>
          )}
        </motion.h1>

        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="font-body text-[#C8A96A]/80 text-base md:text-xl max-w-2xl mx-auto italic leading-relaxed"
          >
            {subtitle}
          </motion.p>
        )}

        {children && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="mt-10"
          >
            {children}
          </motion.div>
        )}
      </div>
    </section>
  );
}
