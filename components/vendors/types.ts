/** Shared types + helpers for the event vendor marketplace. */

export type FieldType = "text" | "textarea" | "select" | "multiselect" | "number" | "boolean";

export interface ProfileField {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  required?: boolean;
  showOnCard?: boolean;
  placeholder?: string;
  help?: string;
}

export interface StandardPackage {
  _id?: string;
  name: string;
  description?: string;
  minGuests: number;
  maxGuests: number;
  mode: "flat" | "hourly";
  hours: number;
  minHours?: number;
  customerPrice: number;
  vendorPayout: number;
  extraHourCustomer?: number;
  extraHourVendor?: number;
}

export interface VendorCategory {
  _id: string;
  name: string;
  slug: string;
  icon: string;
  tagline?: string;
  profileFields: ProfileField[];
  standardPackages: StandardPackage[];
  markupPct: number;
  depositPct?: number;
  responseHours?: number;
  active?: boolean;
  sortOrder?: number;
  activeVendors?: number;
}

export interface VendorService {
  _id?: string;
  name: string;
  description?: string;
  mode: "flat" | "hourly" | "per_guest" | "quote";
  payout: number;
  includedHours: number;
  minHours: number;
  extraHourPayout: number;
  minGuests: number;
  maxGuests: number;
}

export interface VendorRates {
  services: VendorService[];
  standardOptIn: boolean;
  submittedAt?: string;
  note?: string;
}

export interface PriceOption {
  key: string;
  name: string;
  description?: string;
  mode: "flat" | "hourly" | "per_guest" | "quote";
  isStandard: boolean;
  needsQuote: boolean;
  hours: number;
  customerPrice: number;
  basis: string;
  vendorPayout?: number;
  commission?: number;
}

export interface PublicVendor {
  _id: string;
  slug: string;
  businessName: string;
  category: { _id: string; name: string; slug: string; icon: string };
  bio?: string;
  yearsExperience?: number;
  instagram?: string;
  website?: string;
  details: Record<string, unknown>;
  cardFields: Array<{ key: string; label: string; value: unknown }>;
  fields: Array<{ key: string; label: string; type: FieldType }>;
  photoUrl?: string;
  coverUrl?: string;
  photos: string[];
  videoLinks: string[];
  baseCity?: string;
  serviceArea?: string;
  minGuests: number;
  maxGuests: number;
  ratingAvg: number;
  ratingCount: number;
  fromPrice: number | null;
  options: PriceOption[];
}

/** A vendor + package chosen in the add-on popup, carried through the booking wizard. */
export interface VendorSelection {
  vendorId: string;
  vendorName: string;
  vendorPhoto?: string;
  categorySlug: string;
  categoryName: string;
  optionKey: string;
  optionName: string;
  customerPrice: number;
  needsQuote: boolean;
}

export type VendorBookingStatus = "requested" | "accepted" | "deposit_paid" | "paid" | "completed" | "declined" | "expired" | "cancelled";

export const BOOKING_STATUS: Record<VendorBookingStatus, { label: string; cls: string }> = {
  requested: { label: "Waiting for vendor", cls: "bg-sky-500/15 text-sky-300" },
  accepted: { label: "Accepted · payment due", cls: "bg-amber-500/15 text-amber-300" },
  deposit_paid: { label: "Booked · deposit paid", cls: "bg-emerald-500/15 text-emerald-300" },
  paid: { label: "Booked · paid", cls: "bg-emerald-500/15 text-emerald-300" },
  completed: { label: "Completed", cls: "bg-white/10 text-white/70" },
  declined: { label: "Declined", cls: "bg-rose-500/15 text-rose-300" },
  expired: { label: "Expired", cls: "bg-white/10 text-white/60" },
  cancelled: { label: "Cancelled", cls: "bg-white/10 text-white/60" }
};

export const VENDOR_STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: "Pending review", cls: "bg-amber-500/15 text-amber-300" },
  info_requested: { label: "Info requested", cls: "bg-sky-500/15 text-sky-300" },
  active: { label: "Live", cls: "bg-emerald-500/15 text-emerald-300" },
  paused: { label: "Paused", cls: "bg-white/10 text-white/60" },
  rejected: { label: "Rejected", cls: "bg-rose-500/15 text-rose-300" }
};

export const MODE_LABEL: Record<VendorService["mode"], string> = {
  flat: "Package (flat price)",
  hourly: "Per hour",
  per_guest: "Per guest",
  quote: "Custom quote"
};

export const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const money = (n = 0) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export const apiError = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data?.message || fallback;

export const fieldValueText = (v: unknown): string => {
  if (Array.isArray(v)) return v.join(", ");
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (v == null) return "";
  return String(v);
};

export const withMarkup = (payout: number, markupPct: number) => Math.round(payout * (1 + (markupPct || 0) / 100) * 100) / 100;

export const emptyService = (): VendorService => ({
  name: "",
  description: "",
  mode: "flat",
  payout: 0,
  includedHours: 5,
  minHours: 1,
  extraHourPayout: 0,
  minGuests: 1,
  maxGuests: 1000
});

export const dateLabel = (ymd: string) => {
  const d = new Date(`${ymd}T12:00:00`);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
};

export const time12 = (hhmm?: string) => {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${ampm}`;
};
