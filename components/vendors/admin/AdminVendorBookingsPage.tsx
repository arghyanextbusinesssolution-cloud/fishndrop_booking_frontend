"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import api from "@/lib/axios";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { PortalHeader, Tabs } from "@/components/marketplace/partner/shared";
import { BOOKING_STATUS, VendorBookingStatus, apiError, dateLabel, money } from "../types";

type Tab = "open" | "confirmed" | "completed" | "" ;

interface Row {
  _id: string;
  bookingNumber: string;
  status: VendorBookingStatus;
  vendor: string;
  vendorName: string;
  categoryName: string;
  optionName: string;
  date: string;
  guests: number;
  venueName?: string;
  customerName: string;
  customerPhone?: string;
  customerPrice: number;
  vendorPayout: number;
  commission: number;
  amountPaid: number;
  respondByAt?: string;
  payout: { status: "pending" | "paid"; paidAt?: string; reference?: string };
}

/** Admin/staff: every vendor request and booking, with Tropica's cut and vendor payouts. */
export default function AdminVendorBookingsPage() {
  const base = usePathname().startsWith("/employee") ? "/employee" : "/admin";
  const role = useAuthStore((s) => s.user?.role);
  const isAdmin = role === "admin" || role === "owner";
  const [tab, setTab] = useState<Tab>("open");
  const [data, setData] = useState<{ tab: Tab; rows: Row[]; totals: { customer: number; vendor: number; tropica: number; collected: number } } | null>(null);

  const load = useCallback(async (t: Tab) => {
    try {
      const { data } = await api.get("/admin/vendors/bookings", { params: { status: t } });
      setData({ tab: t, rows: data.bookings || [], totals: data.totals });
    } catch (err) {
      toast.error(apiError(err, "Couldn't load bookings"));
    }
  }, []);
  useEffect(() => {
    void load(tab);
  }, [tab, load]);

  const decline = async (r: Row) => {
    const reason = prompt("Reason sent to the customer:", "The vendor isn't available");
    if (reason == null) return;
    try {
      const { data: res } = await api.post(`/admin/vendors/bookings/${r._id}/decline`, { reason });
      toast.success(res.message);
      void load(tab);
    } catch (err) {
      toast.error(apiError(err, "Couldn't decline"));
    }
  };
  const markPaid = async (r: Row) => {
    const reference = prompt(`Mark ${money(r.vendorPayout)} paid to ${r.vendorName}. Reference (Zelle/CashApp/check #):`, "");
    if (reference == null) return;
    try {
      const { data: res } = await api.post(`/admin/vendors/bookings/${r._id}/payout`, { reference });
      toast.success(res.message);
      void load(tab);
    } catch (err) {
      toast.error(apiError(err, "Couldn't update payout"));
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-6 min-h-screen">
      <PortalHeader eyebrow="Event Services" title="Vendor Bookings" subtitle="Requests waiting on vendors, confirmed bookings, and what each vendor is owed." />
      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { value: "open", label: "Open requests" },
          { value: "confirmed", label: "Confirmed" },
          { value: "completed", label: "Completed" },
          { value: "", label: "All" }
        ]}
      />
      {data && data.tab === tab && isAdmin && tab !== "open" && (
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            ["Customers paid", data.totals.collected],
            ["Booking value", data.totals.customer],
            ["Vendor payouts", data.totals.vendor],
            ["Tropica earned", data.totals.tropica]
          ].map(([l, n]) => (
            <div key={l as string} className="rounded-2xl border border-white/10 bg-[#0d1612]/80 p-4">
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/40">{l}</p>
              <p className="font-headline text-2xl text-[#E3C281] mt-1">{money(n as number)}</p>
            </div>
          ))}
        </div>
      )}
      {!data || data.tab !== tab ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#C8A96A]" />
        </div>
      ) : !data.rows.length ? (
        <div className="rounded-2xl border border-white/10 bg-[#0d1612]/80 py-14 text-center text-sm text-white/50">No bookings.</div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0d1612]/80">
          <table className="w-full text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-white/40">
              <tr>
                <th className="p-3">Booking</th>
                <th className="p-3">Vendor</th>
                <th className="p-3">Customer</th>
                <th className="p-3 text-right">Price</th>
                <th className="p-3 text-right">Vendor / Tropica</th>
                <th className="p-3">Status</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r._id} className="border-t border-white/5 text-white/80 align-top">
                  <td className="p-3">
                    <p className="font-semibold text-white">{r.bookingNumber}</p>
                    <p className="text-xs text-white/45">
                      {dateLabel(r.date)} · {r.guests} guests{r.venueName ? ` · ${r.venueName}` : ""}
                    </p>
                  </td>
                  <td className="p-3">
                    <Link href={`${base}/vendors/${r.vendor}`} className="text-[#E3C281] underline">
                      {r.vendorName}
                    </Link>
                    <p className="text-xs text-white/45">
                      {r.categoryName} · {r.optionName}
                    </p>
                  </td>
                  <td className="p-3">
                    {r.customerName}
                    <p className="text-xs text-white/45">{r.customerPhone}</p>
                  </td>
                  <td className="p-3 text-right">{r.customerPrice ? money(r.customerPrice) : "quote"}</td>
                  <td className="p-3 text-right text-xs">
                    {money(r.vendorPayout)} / <span className="text-[#E3C281]">{money(r.commission)}</span>
                  </td>
                  <td className="p-3">
                    <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-bold", BOOKING_STATUS[r.status].cls)}>{BOOKING_STATUS[r.status].label}</span>
                    {["deposit_paid", "paid", "completed"].includes(r.status) && (
                      <p className="text-[11px] mt-1 text-white/50">Payout: {r.payout?.status === "paid" ? `paid${r.payout.reference ? ` (${r.payout.reference})` : ""}` : "owed"}</p>
                    )}
                    {r.status === "requested" && r.respondByAt && <p className="text-[11px] mt-1 text-white/40">answer by {new Date(r.respondByAt).toLocaleString()}</p>}
                  </td>
                  <td className="p-3 text-right">
                    {["requested", "accepted"].includes(r.status) && (
                      <button type="button" onClick={() => decline(r)} className="text-xs text-rose-300 underline">
                        Decline
                      </button>
                    )}
                    {isAdmin && ["deposit_paid", "paid", "completed"].includes(r.status) && r.payout?.status !== "paid" && (
                      <button type="button" onClick={() => markPaid(r)} className="text-xs text-emerald-300 underline whitespace-nowrap">
                        Mark vendor paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
