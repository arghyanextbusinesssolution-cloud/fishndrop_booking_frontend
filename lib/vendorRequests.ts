"use client";

import toast from "react-hot-toast";
import api from "@/lib/axios";
import type { VendorSelection } from "@/components/vendors/types";

export const ymd = (d: unknown): string | null => {
  if (!d) return null;
  if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  const date = new Date(d as string);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

/** "18:00" or "6:00 PM" → "18:00" (undefined when unknown). */
const hhmm = (t: unknown): string | undefined => {
  if (typeof t !== "string") return undefined;
  const m = t.trim().match(/^(\d{1,2}):(\d{2})\s*([AaPp][Mm])?$/);
  if (!m) return undefined;
  let h = Number(m[1]);
  if (m[3]) h = (h % 12) + (/p/i.test(m[3]) ? 12 : 0);
  return `${String(h).padStart(2, "0")}:${m[2]}`;
};

/**
 * After the venue booking is placed, send each chosen vendor a booking request.
 * Never throws: the venue booking already succeeded, so failures are only reported.
 */
export async function sendVendorRequests(
  selections: VendorSelection[] | undefined,
  data: {
    date: unknown;
    time?: unknown;
    durationHours?: number;
    guests: number;
    occasion?: string;
    notes?: string;
    venueName?: string;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
  },
  link: { linkedBookingId?: string; linkedMarketplaceBookingId?: string } = {}
): Promise<void> {
  if (!selections?.length) return;
  const date = ymd(data.date);
  if (!date) return;
  try {
    const { data: res } = await api.post("/vendors/requests", {
      selections: selections.map((s) => ({ vendorId: s.vendorId, optionKey: s.optionKey })),
      event: {
        date,
        startTime: hhmm(data.time),
        hours: data.durationHours || 5,
        guests: data.guests,
        occasion: data.occasion,
        notes: data.notes,
        venueName: data.venueName,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        ...link
      }
    });
    toast.success(`${res.message} You'll get a payment link when they accept.`, { duration: 6000 });
    (res.problems || []).forEach((p: string) => toast(p, { icon: "⚠️", duration: 7000 }));
  } catch (err) {
    toast.error(
      (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Your booking is confirmed, but we couldn't send the vendor request. Please add it from Event Services in your account.",
      { duration: 8000 }
    );
  }
}
