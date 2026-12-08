"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { CalendarDays, Clock, CreditCard, Loader2, Users } from "lucide-react";
import api from "@/lib/axios";
import { cn } from "@/lib/utils";
import { MarketplacePayDialog } from "@/components/marketplace/MarketplacePayDialog";
import { BOOKING_STATUS, VendorBookingStatus, apiError, dateLabel, money, time12 } from "./types";

interface Row {
  _id: string;
  bookingNumber: string;
  status: VendorBookingStatus;
  vendorName: string;
  vendorSlug?: string;
  vendorPhoto?: string;
  categoryName: string;
  categorySlug: string;
  optionName: string;
  needsQuote: boolean;
  date: string;
  startTime?: string;
  endTime?: string;
  hours: number;
  guests: number;
  venueName?: string;
  customerPrice: number;
  depositAmount: number;
  amountPaid: number;
  remainingAmount: number;
  vendorMessage?: string;
  declineReason?: string;
  cancelReason?: string;
}

/** Customer: DJs, chefs, photographers… requested for their events, and paying them. */
export default function UserVendorBookingsPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [paying, setPaying] = useState<Row | null>(null);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/vendors/requests/my");
      setRows(data.requests || []);
    } catch (err) {
      toast.error(apiError(err, "Couldn't load your event services"));
      setRows([]);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const cancel = async (r: Row) => {
    if (!confirm(`Cancel your request with ${r.vendorName}?`)) return;
    try {
      const { data } = await api.post(`/vendors/requests/${r._id}/cancel`);
      toast.success(data.message);
      void load();
    } catch (err) {
      toast.error(apiError(err, "Couldn't cancel"));
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-6 min-h-screen">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-[#C8A96A] block">My account</span>
          <h1 className="text-3xl md:text-4xl font-headline italic text-white">Event Services</h1>
          <p className="text-xs text-white/60">DJs, chefs, photographers and videographers you&apos;ve requested. Pay here once they accept.</p>
        </div>
        <Link href="/book-venue" className="rounded-full border border-[#C8A96A]/50 text-[#C8A96A] px-4 py-2 text-xs font-bold">
          Book a venue
        </Link>
      </header>

      {!rows ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#C8A96A]" />
        </div>
      ) : !rows.length ? (
        <div className="rounded-2xl border border-white/10 bg-[#0d1612]/80 py-14 text-center text-sm text-white/50">
          No event services yet. Add a DJ, chef, photographer or videographer at the Add-ons step when you{" "}
          <Link href="/book-venue" className="text-[#C8A96A] underline">
            book a venue
          </Link>
          .
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((r) => {
            const due = r.status === "accepted" || (r.status === "deposit_paid" && r.remainingAmount > 0);
            return (
              <div key={r._id} className={cn("rounded-2xl border bg-[#0d1612]/80 p-5 space-y-3", due ? "border-[#C8A96A]/50" : "border-white/10")}>
                <div className="flex flex-wrap items-start gap-4">
                  {r.vendorPhoto ? (
                    <img src={r.vendorPhoto} alt="" className="w-14 h-14 rounded-full object-cover border border-white/10" />
                  ) : (
                    <span className="w-14 h-14 rounded-full bg-[#C8A96A]/15 text-[#C8A96A] flex items-center justify-center font-headline text-xl">{r.vendorName.charAt(0)}</span>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[#C8A96A]/80">{r.categoryName}</p>
                    <p className="font-headline text-xl text-white">
                      {r.vendorSlug ? (
                        <Link href={`/vendors/${r.vendorSlug}`} className="hover:underline">
                          {r.vendorName}
                        </Link>
                      ) : (
                        r.vendorName
                      )}
                    </p>
                    <p className="text-xs text-white/50">
                      {r.optionName} · {r.bookingNumber}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={cn("rounded-full px-3 py-1 text-[11px] font-bold", BOOKING_STATUS[r.status].cls)}>
                      {r.status === "requested" && r.needsQuote ? "Waiting for quote" : BOOKING_STATUS[r.status].label}
                    </span>
                    <p className="mt-2 font-headline text-2xl text-[#E3C281]">{r.customerPrice ? money(r.customerPrice) : "Quote"}</p>
                    {r.amountPaid > 0 && <p className="text-[11px] text-white/50">paid {money(r.amountPaid)}</p>}
                  </div>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-white/60">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="w-3.5 h-3.5 text-[#C8A96A]" /> {dateLabel(r.date)}
                  </span>
                  {r.startTime && (
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#C8A96A]" /> {time12(r.startTime)} ({r.hours}h)
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#C8A96A]" /> {r.guests} guests
                  </span>
                  {r.venueName && <span>📍 {r.venueName}</span>}
                </div>
                {r.vendorMessage && <p className="text-sm text-white/70 italic">“{r.vendorMessage}”</p>}
                {(r.declineReason || r.cancelReason) && <p className="text-xs text-rose-300">{r.declineReason || r.cancelReason}</p>}
                <div className="flex flex-wrap gap-2">
                  {due && (
                    <button
                      type="button"
                      onClick={() => setPaying(r)}
                      className="flex items-center gap-1.5 rounded-full bg-[#C8A96A] text-[#0d1612] px-5 py-2 text-sm font-bold"
                    >
                      <CreditCard className="w-4 h-4" />
                      {r.status === "deposit_paid"
                        ? `Pay balance ${money(r.remainingAmount)}`
                        : r.depositAmount < r.customerPrice
                        ? `Pay deposit ${money(r.depositAmount)}`
                        : `Pay ${money(r.customerPrice)} to confirm`}
                    </button>
                  )}
                  {(r.status === "requested" || r.status === "accepted") && (
                    <button type="button" onClick={() => cancel(r)} className="rounded-full border border-white/15 text-white/60 px-4 py-2 text-xs font-bold">
                      Cancel request
                    </button>
                  )}

                </div>
              </div>
            );
          })}
        </div>
      )}

      {paying && (
        <MarketplacePayDialog
          apiBase="/vendors/requests"
          booking={{
            _id: paying._id,
            bookingNumber: paying.bookingNumber,
            venueName: paying.vendorName,
            venue: { name: paying.vendorName, logoUrl: paying.vendorPhoto },
            date: paying.date,
            startTime: paying.startTime,
            endTime: paying.endTime,
            guests: paying.guests,
            customerPrice: paying.customerPrice,
            amountPaid: paying.amountPaid,
            remainingAmount: paying.remainingAmount,
            status: paying.status
          }}
          onClose={() => setPaying(null)}
          onPaid={(_u, status) => {
            setPaying(null);
            toast.success(status === "succeeded" ? "Payment received — you're booked!" : "Payment processing — we'll confirm shortly.");
            void load();
          }}
        />
      )}
    </div>
  );
}
