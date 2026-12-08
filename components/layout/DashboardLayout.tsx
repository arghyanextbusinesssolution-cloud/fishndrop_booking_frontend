"use client";

import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import {
  History,
  PlusCircle,
  LogOut,
  LayoutDashboard,
  Landmark,
  CalendarRange,
  CalendarDays,
  User,
  Settings,
  KeyRound,
  UserCircle,
  Menu,
  X,
  TableProperties,
  CreditCard,
  Lock,
  Wrench,
  Ticket,
  UtensilsCrossed,
  DollarSign,
  Users,
  BookOpen,
  Camera,
  MapPin,
  ShieldCheck,
  UserPlus,
  QrCode,
  Clock,
  BarChart3,
  Percent,
  PartyPopper,
  MailOpen,
  Database,
  Store,
  Music2,
  Sparkles,
  UserCog,
  Star,
} from "lucide-react";
import api from "@/lib/axios";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { useState, useEffect } from "react";
import { useUpcomingParties, relativeDay } from "@/hooks/useUpcomingParties";
import { formatTimeTo12Hour } from "@/lib/utils";

const SidebarItem = ({
  icon: Icon,
  label,
  href,
  active,
  onClick,
  badge,
}: {
  icon: any;
  label: string;
  href: string;
  active: boolean;
  onClick?: () => void;
  badge?: number;
}) => (
  <Link
    href={href}
    onClick={onClick}
    className={cn(
      "flex items-center gap-3.5 px-7 py-3.5 w-full transition-all duration-500 group relative",
      active
        ? "bg-gradient-to-r from-[#C8A96A]/20 via-[#C8A96A]/[0.08] to-transparent text-[#F1D9A0]"
        : "text-[#C8A96A]/60 hover:text-[#E0C68E] hover:bg-[#C8A96A]/[0.07]"
    )}
  >
    {active && (
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gold-gradient" />
    )}
    <Icon
      className={cn(
        "w-5 h-5 shrink-0 transition-colors duration-500",
        active ? "text-[#F1D9A0] drop-shadow-[0_0_6px_rgba(255,190,90,0.6)]" : "text-[#C8A96A]/45 group-hover:text-[#E0C68E]"
      )}
      strokeWidth={1.5}
    />
    <span
      className={cn(
        "text-[13px] uppercase tracking-[0.1em] font-bold leading-snug",
        active ? "text-[#F1D9A0]" : "text-[#C8A96A]/65 group-hover:text-[#E0C68E]"
      )}
    >
      {label}
    </span>
    {badge ? (
      <span className="ml-auto rounded-full bg-[#C8A96A] text-[#0d1612] text-[10px] font-bold px-2 py-0.5">{badge}</span>
    ) : null}
  </Link>
);

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearAuth, fetchMe } = useAuthStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Sync latest user profile & verification status from DB on mount
  useEffect(() => {
    if (user) {
      void fetchMe();
    }
  }, []);

  const isAdmin = user?.role === "admin" || user?.role === "owner";
  const isOwnerOrAdmin =
    isAdmin &&
    !user?.name?.toLowerCase().includes("sarah") &&
    !user?.email?.toLowerCase().includes("sarah");

  // Close mobile menu on path change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    clearAuth();
    // Hard redirect — clears Next.js router cache + Zustand in-memory state
    if (typeof window !== "undefined") {
      window.location.replace("/");
    }
  };

  const isStaff = user?.role === "staff";
  const isPromoter = user?.role === "promoter";
  const isApprovedPromoter = isPromoter && user?.promoterStatus === "approved";
  const isVenueOwner = user?.role === "venue_owner";
  const isVendor = user?.role === "vendor";
  const isGuestUser = !!user && !isAdmin && !isStaff && !isPromoter && !isVenueOwner && !isVendor;

  // Badge on "Vendors": applications + rate changes waiting for staff
  const [vendorAttention, setVendorAttention] = useState(0);
  useEffect(() => {
    if (!isAdmin && !isStaff) return;
    let cancelled = false;
    api
      .get("/admin/vendors/summary")
      .then(({ data }) => !cancelled && setVendorAttention(data?.summary?.needsAttention || 0))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [isAdmin, isStaff, pathname]);
  const upcoming = useUpcomingParties(isGuestUser);
  const nextUp = upcoming?.[0];

  const adminNavItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
    ...(isOwnerOrAdmin
      ? [
          { icon: DollarSign, label: "Financials", href: "/admin/financials" },
          { icon: Landmark, label: "External Revenue", href: "/admin/external-revenue" }
        ]
      : []),
    { icon: CalendarDays, label: "Bookings", href: "/admin/bookings" },
    { icon: PartyPopper, label: "Celebrations", href: "/admin/celebrations" },
    { icon: Users, label: "Users", href: "/admin/users" },
    { icon: Database, label: "Data Center", href: "/admin/data-center" },
    ...(isOwnerOrAdmin ? [{ icon: History, label: "Audit Log", href: "/admin/audit-log" }] : []),
    ...(isOwnerOrAdmin ? [{ icon: KeyRound, label: "Environment", href: "/admin/env" }] : []),
    { icon: ShieldCheck, label: "Verify Promoters", href: "/admin/promoters" },
    { icon: BarChart3, label: "Events", href: "/admin/events-overview" },
    { icon: Percent, label: "Commission", href: "/admin/commission" },
    { icon: Ticket, label: "Verify Events", href: "/admin/events" },
    { icon: UserPlus, label: "Employees", href: "/admin/employees" },
    { icon: Store, label: "Venue Owners", href: "/admin/venue-owners" },
    { icon: Music2, label: "Vendors", href: "/admin/vendors", badge: vendorAttention },
    { icon: Sparkles, label: "Vendor Bookings", href: "/admin/vendor-bookings" },
    { icon: QrCode, label: "Door QR Check-In", href: "/admin/check-in" },
    { icon: UtensilsCrossed, label: "Restaurants & Catering", href: "/admin/catering" },
    { icon: TableProperties, label: "Tables", href: "/admin/tables" },
    { icon: CreditCard, label: "Payments", href: "/admin/payments" },
    { icon: Lock, label: "Slot Locks", href: "/admin/locks" },
    { icon: Ticket, label: "Coupons", href: "/admin/coupons" },
    { icon: BookOpen, label: "Blog", href: "/admin/blog" },
    { icon: Camera, label: "Gallery & Photos", href: "/admin/gallery" },
    { icon: Wrench, label: "Settings", href: "/admin/settings" },
    { icon: MapPin, label: "Venue Booking Checkout", href: "/admin/tour-checkouts" },
  ];

  const staffNavItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/employee" },
    { icon: ShieldCheck, label: "Verify Promoters", href: "/employee/promoters" },
    { icon: BarChart3, label: "Events", href: "/employee/events-overview" },
    { icon: Ticket, label: "Verify Events", href: "/employee/events" },
    { icon: CreditCard, label: "Payments & Payouts", href: "/employee/payments" },
    { icon: QrCode, label: "Door QR Check-In", href: "/employee/check-in" },
    { icon: PartyPopper, label: "Celebrations", href: "/employee/celebrations" },
    { icon: CalendarDays, label: "Bookings", href: "/employee/bookings" },
    { icon: TableProperties, label: "Tables", href: "/employee/tables" },
    { icon: UtensilsCrossed, label: "Restaurants & Catering", href: "/employee/catering" },
    { icon: Store, label: "Venue Owners", href: "/employee/venue-owners" },
    { icon: Music2, label: "Vendors", href: "/employee/vendors", badge: vendorAttention },
    { icon: Sparkles, label: "Vendor Bookings", href: "/employee/vendor-bookings" },
  ];

  // Event vendors (DJs, chefs, photographers…) — self sign-up, activated by staff
  const vendorNavItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/vendor-portal" },
    { icon: MailOpen, label: "Booking Requests", href: "/vendor-portal/requests" },
    { icon: CalendarDays, label: "My Bookings", href: "/vendor-portal/bookings" },
    { icon: UserCog, label: "My Profile", href: "/vendor-portal/profile" },
    { icon: DollarSign, label: "Rates & Packages", href: "/vendor-portal/rates" },
    { icon: Lock, label: "Availability", href: "/vendor-portal/availability" },
  ];

  const promoterNavItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/promoter" },
    { icon: BarChart3, label: "Events", href: "/promoter/analytics" },
    { icon: CalendarDays, label: "My Events", href: "/promoter/events" },
    { icon: PlusCircle, label: "Create Event", href: "/promoter/events/new" },
    { icon: History, label: "Sales History", href: "/promoter/bookings" },
    { icon: QrCode, label: "Door QR Check-In", href: "/promoter/check-in" },
    { icon: DollarSign, label: "Stripe & Payouts", href: "/promoter/payouts" },
  ];

  // Partner venue owners (logins created by staff from "Venue Owners")
  const venueOwnerNavItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/partner-portal" },
    { icon: CalendarRange, label: "Calendar", href: "/partner-portal/calendar" },
    { icon: MailOpen, label: "Booking Requests", href: "/partner-portal/requests" },
    { icon: CalendarDays, label: "Bookings", href: "/partner-portal/bookings" },
    { icon: Lock, label: "Availability", href: "/partner-portal/availability" },
    { icon: Camera, label: "Brand & Theme", href: "/partner-portal/brand" },
    { icon: DollarSign, label: "Stripe & Payouts", href: "/partner-portal/payouts" },
  ];

  const pendingPromoterNavItems = [
    { icon: Clock, label: "Application Status", href: "/promoter" },
  ];

  const userNavItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/user" },
    { icon: CalendarDays, label: "Reservations", href: "/user/bookings" },
    { icon: Ticket, label: "Event Tickets", href: "/user/tickets" },
    { icon: PartyPopper, label: "Celebrations", href: "/user/celebrations" },
    { icon: MailOpen, label: "Invitations", href: "/user/invites" },
    { icon: UtensilsCrossed, label: "Venue Bookings", href: "/user/venue-bookings" },
    { icon: Store, label: "Partner Venues", href: "/user/marketplace-bookings" },
    { icon: Star, label: "Event Services", href: "/user/vendor-bookings" },
    { icon: User, label: "Dining Profile", href: "/user/profile" },
  ];

  const navItems = isAdmin
    ? adminNavItems
    : isStaff
    ? staffNavItems
    : isVenueOwner
    ? venueOwnerNavItems
    : isVendor
    ? vendorNavItems
    : isApprovedPromoter
    ? promoterNavItems
    : isPromoter
    ? pendingPromoterNavItems
    : userNavItems;

  const isActive = (href: string) => {
    if (href === "/admin" || href === "/user" || href === "/promoter" || href === "/employee" || href === "/partner-portal" || href === "/vendor-portal") {
      return pathname === href;
    }
    if (!(pathname === href || pathname.startsWith(`${href}/`))) return false;
    // A more specific menu item wins (e.g. "/promoter/events/new" over "/promoter/events")
    return !navItems.some(
      (item) => item.href.length > href.length && (pathname === item.href || pathname.startsWith(`${item.href}/`))
    );
  };

  return (
    <div className="flex min-h-screen relative bg-[#0b0704]">
      {/* Warm teak-and-lantern backdrop (same theme as sign in / invitations) */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        <div className="absolute inset-0 opacity-[0.35] bg-[repeating-linear-gradient(90deg,#2b1a0e_0px,#3a2414_14px,#24150b_30px,#0d0805_32px,#0d0805_34px)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_60%_0%,rgba(255,176,80,0.12),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.75)_100%)]" />
      </div>
      {/* Mobile Top Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 border-b border-[#C8A96A]/15 z-40 flex items-center justify-between px-4 sm:px-6 backdrop-blur-md bg-[#100a05]/95">
        <Link
          href="/"
          className="flex items-center focus:outline-none"
        >
          <div className="relative h-11 w-36 sm:h-12 sm:w-40">
            <Image
              src="/tropica-logo.png"
              alt="Tropica"
              fill
              className="object-contain object-left"
              priority
            />
          </div>
        </Link>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 text-secondary hover:text-primary transition-colors"
        >
          {isMobileMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Sidebar Backdrop (Mobile) */}
      <div
        className={cn(
          "fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity duration-500 lg:hidden",
          isMobileMenuOpen
            ? "opacity-100"
            : "opacity-0 pointer-events-none"
        )}
        onClick={() => setIsMobileMenuOpen(false)}
      />

      {/* Sidebar */}
      <aside
        className={cn(
          "w-72 flex flex-col py-12 fixed h-screen overflow-y-auto z-50 transition-transform duration-500 lg:translate-x-0 tracking-tight border-r border-[#C8A96A]/25 bg-gradient-to-b from-[#150e07] via-[#0f0a05] to-[#0a0603] shadow-[8px_0_40px_-12px_rgba(0,0,0,0.8)]",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="px-8 mb-16 hidden lg:block">
          <Link
            href="/"
            className="flex items-center"
          >
            <div className="relative w-72 h-24 hover:brightness-110 transition-all">
              <Image
                src="/tropica-logo.png"
                alt="Tropica"
                fill
                className="object-contain"
                priority
              />
            </div>
          </Link>
        </div>

        <div className="px-8 mt-4 lg:mt-0 mb-12 flex items-center gap-4 group cursor-pointer text-left">
          <div className="w-12 h-12 rounded-full border border-[#C8A96A]/40 bg-[#C8A96A]/10 flex items-center justify-center overflow-hidden shadow-[0_0_18px_-6px_rgba(255,190,90,0.6)]">
            <UserCircle
              className="w-7 h-7 text-[#E0C68E]"
              strokeWidth={1}
            />
          </div>
          <div className="space-y-0.5">
            <p className="font-headline text-xl italic leading-none truncate max-w-[160px] text-[#C8A96A]">
              {isAdmin ? "The Concierge" : isStaff ? (user?.name || "Staff Member") : isPromoter ? (user?.companyName || user?.name || "Organizer") : isVenueOwner ? (user?.name || "Venue Partner") : (user?.name || "Guest")}
            </p>
            <p className="text-[11px] uppercase tracking-widest text-[#C8A96A]/60 font-bold truncate max-w-[160px]">
              {isAdmin ? "System Admin" : isStaff ? "Employee" : isApprovedPromoter ? "Event Organizer" : isPromoter ? "Pending Approval" : isVenueOwner ? "Venue Partner" : "Tropica Guest"}
            </p>
          </div>
        </div>

        <nav className="flex-grow space-y-1">
          {navItems.map((item) => (
            <SidebarItem
              key={item.href}
              {...item}
              active={isActive(item.href)}
              onClick={() => setIsMobileMenuOpen(false)}
            />
          ))}

          {isGuestUser && nextUp && (
            <div className="px-6 pt-6">
              <Link
                href={nextUp.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block rounded-xl border border-[#C8A96A]/30 bg-[#C8A96A]/10 hover:bg-[#C8A96A]/15 p-4 transition-colors"
              >
                <p className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#C8A96A]">
                  Up next · {relativeDay(nextUp.dayKey)}
                </p>
                <p className="mt-1 text-base font-semibold text-white leading-snug line-clamp-2">{nextUp.title}</p>
                <p className="text-xs text-white/60 mt-0.5">
                  {formatTimeTo12Hour(nextUp.startTime)} · {nextUp.badge}
                </p>
                {upcoming && upcoming.length > 1 && (
                  <p className="text-[11px] text-white/45 mt-1.5">+{upcoming.length - 1} more coming up</p>
                )}
              </Link>
            </div>
          )}

          {!isAdmin && !isStaff && !isPromoter && !isVenueOwner && !isVendor && (
            <div className="px-8 pt-8">
              <Link
                href="/"
                className="bg-gold-gradient w-full py-4 rounded-lg text-on-primary font-label tracking-[0.2em] uppercase text-xs font-bold text-center block shadow-lg shadow-primary/10 hover:scale-[1.02] transition-all active:scale-95"
              >
                Book a Journey
              </Link>
            </div>
          )}
        </nav>

        <div className="px-8 mt-auto pt-8 border-t border-[#C8A96A]/15">
          <button
            onClick={handleLogout}
            className="flex items-center gap-4 text-[#C8A96A]/40 hover:text-error group transition-colors duration-500 w-full"
          >
            <LogOut className="w-5 h-5" strokeWidth={1.5} />
            <span className="text-[13px] uppercase tracking-widest font-bold">
              Sign Out
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="relative z-10 flex-grow lg:ml-72 min-h-screen pt-16 lg:pt-0 overflow-x-auto">
        {children}
      </main>
    </div>
  );
}
