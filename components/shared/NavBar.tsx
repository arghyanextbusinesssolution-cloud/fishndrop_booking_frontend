"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { useState, useEffect } from "react";
import { NavSpinnerLink } from "@/components/shared/NavSpinnerLink";
import { UserProfileMenu } from "@/components/shared/UserProfileMenu";
import { Menu, X } from "lucide-react";

export const NavBar = () => {
  const pathname = usePathname();
  const { isAuthenticated } = useAuthStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleScroll = (e?: Event) => {
      const scrollPos =
        window.scrollY ||
        (e?.target instanceof HTMLElement ? e.target.scrollTop : 0) ||
        document.documentElement.scrollTop;
      setIsScrolled(scrollPos > 20);
    };
    window.addEventListener("scroll", handleScroll, true);
    return () => window.removeEventListener("scroll", handleScroll, true);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const isHomePage = pathname === "/";
  const useTransparentNav = isHomePage && !isScrolled;

  const navLinks = [
    { href: "/events", label: "Events" },
    { href: "/about", label: "About" },
    { href: "/our-dining", label: "Our Dining" },
    { href: "/gallery", label: "Gallery" },
    { href: "/blog", label: "Blog" }
  ];

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-out",
        useTransparentNav
          ? "bg-gradient-to-b from-black/85 via-black/40 to-transparent py-4 md:py-5"
          : "bg-[#071912]/98 backdrop-blur-2xl border-b border-[#C8A96A]/25 shadow-[0_10px_35px_-5px_rgba(0,0,0,0.65)] py-3 md:py-3.5"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-12 flex items-center justify-between">
        {/* Brand Logo */}
        <NavSpinnerLink href="/" className="flex items-center group">
          <div className="relative h-12 w-32 sm:h-14 sm:w-40 md:h-16 md:w-48 transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/tropica-logo.png"
              alt="Tropica Sanctuary"
              fill
              className="object-contain object-left drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]"
              priority
            />
          </div>
        </NavSpinnerLink>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "font-label text-xs uppercase tracking-[0.2em] font-semibold transition-all duration-300 py-1 relative",
                  isActive
                    ? "text-[#E5C77A] drop-shadow-[0_0_12px_rgba(200,169,106,0.5)]"
                    : "text-[#E5E7EB]/80 hover:text-[#E5C77A]"
                )}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#C8A96A] to-transparent rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Navigation & Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Join as a Vendor (DJs, chefs, photographers, videographers) */}
          <NavSpinnerLink
            href="/vendors/join"
            className="hidden lg:inline-flex items-center text-[10px] md:text-[11px] uppercase tracking-[0.18em] text-white/75 hover:text-[#E5C77A] px-2 py-2.5 transition-colors duration-300 font-bold whitespace-nowrap"
          >
            Join as Vendor
          </NavSpinnerLink>

          {/* Book Private Space Button */}
          <NavSpinnerLink
            href="/book-venue"
            className="hidden sm:inline-flex items-center text-[10px] md:text-[11px] uppercase tracking-[0.18em] text-[#E5C77A] border border-[#C8A96A]/40 px-4 md:px-5 py-2.5 rounded-full hover:bg-[#C8A96A]/15 hover:border-[#C8A96A] hover:shadow-[0_0_20px_rgba(200,169,106,0.25)] transition-all duration-300 font-bold backdrop-blur-sm"
          >
            Book Private Space
          </NavSpinnerLink>

          {/* Primary CTA (Sign In / Dashboard) */}
          {mounted && (
            isAuthenticated ? (
              <UserProfileMenu />
            ) : (
              <NavSpinnerLink
                href="/login"
                className="bg-gradient-to-r from-[#C8A96A] via-[#E8CB8A] to-[#C8A96A] px-5 sm:px-7 py-2.5 rounded-full text-[#0d1612] font-body tracking-[0.18em] uppercase text-[10px] md:text-[11px] font-black shadow-lg shadow-[#C8A96A]/25 hover:shadow-[0_0_25px_rgba(200,169,106,0.45)] hover:scale-[1.03] active:scale-95 transition-all duration-300"
              >
                Sign In
              </NavSpinnerLink>
            )
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden flex items-center justify-center w-10 h-10 rounded-full border border-[#C8A96A]/30 text-[#C8A96A] hover:bg-[#C8A96A]/15 transition-all"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#071912]/98 border-b border-[#C8A96A]/30 backdrop-blur-2xl px-6 py-6 animate-fade-in-up">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "font-label text-sm uppercase tracking-[0.2em] py-2 transition-colors flex items-center justify-between",
                    isActive
                      ? "text-[#E5C77A] font-bold"
                      : "text-white/80 hover:text-[#E5C77A]"
                  )}
                >
                  <span>{link.label}</span>
                </Link>
              );
            })}

            <div className="pt-3 border-t border-[#C8A96A]/20 flex flex-col gap-3">
              <Link
                href="/book-venue"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center text-xs uppercase tracking-[0.2em] text-[#E5C77A] border border-[#C8A96A]/40 py-3 rounded-full hover:bg-[#C8A96A]/10 font-bold"
              >
                Book Private Space ($800 · 5 Hours)
              </Link>
              <Link
                href="/vendors/join"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center text-xs uppercase tracking-[0.2em] text-white/80 border border-white/15 py-3 rounded-full hover:border-[#C8A96A]/50 hover:text-[#E5C77A] font-bold"
              >
                Join as a Vendor (DJ · Chef · Photo · Video)
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
