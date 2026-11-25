"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Loader2,
  Mail,
  Pencil,
  Phone,
  ReceiptText,
  RefreshCw,
  Search,
  Sparkles,
  User as UserIcon,
  UserCheck,
  XCircle
} from "lucide-react";
import api from "@/lib/axios";
import { formatTimeTo12Hour, toCurrentSiteUrl } from "@/lib/utils";
import { CATERING_LABEL_MAP } from "@/lib/cateringRestaurants";
import { EditBookingModal } from "@/components/admin/EditBookingModal";

interface Guest {
  _id: string;
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  passCode: string;
  status: "approved" | "pending_approval" | "rejected" | "cancelled" | "removed";
  checkedIn: boolean;
  checkedInAt?: string;
  checkedInByName?: string;
  createdAt: string;
}

interface Stats {
  capacity: number;
  signedUp: number;
  approved: number;
  pendingApproval: number;
  rejected: number;
  spotsLeft: number;
  arrived: number;
  notArrived: number;
  signUpRate: number;
  attendanceRate: number;
}

interface Overview {
  booking: any;
  inviteLink: string | null;
  invitesActive: boolean;
  stats: Stats;
  guests: Guest[];
  /** Money actually received, worked out by the backend (not the planned deposit). */
  payment?: { paid: number; remaining: number; nothingPaid: boolean; cancellationReason: string | null };
}

type GuestFilter = "all" | "arrived" | "not_arrived" | "pending";

/* Validated chart tokens on the dark surface (same as Events analytics) */
const C = { arrived: "#B8872A", signed: "#4A86CF", open: "#2a3b33", surface: "#0c1a14" };

const money = (n?: number) => `$${(Number(n) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const nice = (s?: string) => (s || "").replace(/_/g, " ");

function Tile({ label, value, sub, accent }: { label: string; value: string | number; sub?: string; accent?: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <p className="text-[10px] uppercase tracking-[0.15em] text-white/50 font-bold">{label}</p>
      <p className="mt-1.5 text-3xl font-bold tabular-nums" style={{ color: accent || "#fff" }}>
        {value}
      </p>
      {sub && <p className="text-[11px] text-white/45 mt-0.5">{sub}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ Payment history helpers */
type PaymentEntry = {
  amount: number;
  paymentMethod?: string;
  paymentType?: string;
  status?: string;
  transactionId?: string;
  proofUrl?: string;
  notes?: string;
  paidAt?: string;
  verifiedBy?: string;
  verifiedByName?: string;
  verifiedAt?: string;
};

const PAYMENT_TYPE_LABEL: Record<string, string> = {
  deposit: "Deposit",
  balance_partial: "Balance (part)",
  balance_full: "Balance (final)",
  food_catering: "Catering",
  manual: "Extra / add-on"
};
const METHOD_LABEL: Record<string, string> = { card: "Card", zelle: "Zelle", cash: "Cash", bank_transfer: "Bank transfer", other: "Other" };

/** How a payment was verified — explicit on new records, inferred on older ones. */
const verificationOf = (p: PaymentEntry): { label: string; tone: "auto" | "staff" | "card" | "pending" } => {
  if (p.status === "pending") return { label: "Awaiting verification", tone: "pending" };
  const tx = String(p.transactionId || "");
  const n = String(p.notes || "").toLowerCase();
  const by = p.verifiedBy;
  if (by === "zelle_webhook" || (!by && (/^GHL-ZEL/i.test(tx) || /via ghl|ghl zelle|zelle webhook|bank of america|sent you \$/.test(n))))
    return { label: "Automatically by the Zelle webhook (bank alert)", tone: "auto" };
  if (by === "stripe" || (!by && (/^(pi_|cs_|ch_)/.test(tx) || p.paymentMethod === "card"))) return { label: "Card payment (Stripe)", tone: "card" };
  if (by === "admin" || (!by && /admin|manual|staff|verified as/.test(n)))
    return { label: `Manually by ${p.verifiedByName || "an admin"}`, tone: "staff" };
  return { label: "Recorded", tone: "staff" };
};

const fmtDateTime = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York" })
    : "—";

interface PaymentHistoryBooking {
  paymentBreakdown?: PaymentEntry[];
  remainingAmount?: number;
  zelleProofUrl?: string;
  remainingZelleProofUrl?: string;
  foodZelleProofUrl?: string;
}

function PaymentHistory({ booking }: { booking: PaymentHistoryBooking }) {
  const entries: PaymentEntry[] = [...(booking.paymentBreakdown || [])].sort(
    (a: PaymentEntry, b: PaymentEntry) => new Date(a.paidAt || 0).getTime() - new Date(b.paidAt || 0).getTime()
  );
  const verified = entries.filter((p) => p.status !== "pending");
  const pending = entries.filter((p) => p.status === "pending");
  const received = verified.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const pendingSum = pending.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const proofFor = (p: PaymentEntry) =>
    p.proofUrl ||
    (p.paymentMethod === "zelle"
      ? p.paymentType === "deposit"
        ? booking.zelleProofUrl
        : p.paymentType?.startsWith("balance")
          ? booking.remainingZelleProofUrl
          : p.paymentType === "food_catering"
            ? booking.foodZelleProofUrl
            : undefined
      : undefined);
  const toneCls = { auto: "text-sky-300", staff: "text-amber-200", card: "text-emerald-300", pending: "text-orange-300" } as const;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <ReceiptText className="w-4 h-4 text-[#C8A96A]" /> Payment history
        </h2>
        <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
            {verified.length} verified {verified.length === 1 ? "payment" : "payments"} · {usd(received)}
          </span>
          {pending.length > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-orange-500/15 text-orange-300 border border-orange-500/25">
              {pending.length} awaiting check · {usd(pendingSum)}
            </span>
          )}
          <span
            className={
              Number(booking.remainingAmount || 0) > 0
                ? "px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-200 border border-amber-500/25"
                : "px-2.5 py-1 rounded-full bg-white/10 text-white/80 border border-white/15"
            }
          >
            {Number(booking.remainingAmount || 0) > 0 ? `${usd(Number(booking.remainingAmount))} remaining` : "Nothing remaining"}
          </span>
        </div>
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-white/50">No payments recorded yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-widest text-white/40 border-b border-white/10">
                <th className="py-2 pr-3 font-bold">Date</th>
                <th className="py-2 pr-3 font-bold">Type</th>
                <th className="py-2 pr-3 font-bold">Method</th>
                <th className="py-2 pr-3 font-bold text-right">Amount</th>
                <th className="py-2 pr-3 font-bold">Verified</th>
                <th className="py-2 font-bold">Proof</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((p, i) => {
                const v = verificationOf(p);
                const proof = proofFor(p);
                return (
                  <tr key={i} className="border-b border-white/5 last:border-0 align-top">
                    <td className="py-2.5 pr-3 text-white/70 whitespace-nowrap">{fmtDateTime(p.paidAt)}</td>
                    <td className="py-2.5 pr-3">{PAYMENT_TYPE_LABEL[p.paymentType || ""] || "Payment"}</td>
                    <td className="py-2.5 pr-3 text-white/70">{METHOD_LABEL[p.paymentMethod || ""] || "—"}</td>
                    <td className="py-2.5 pr-3 text-right font-semibold whitespace-nowrap">{usd(Number(p.amount) || 0)}</td>
                    <td className="py-2.5 pr-3">
                      <span className={`font-medium ${toneCls[v.tone]}`}>{v.label}</span>
                      {p.status !== "pending" && (p.verifiedAt || p.paidAt) && (
                        <span className="block text-[11px] text-white/40">{fmtDateTime(p.verifiedAt || p.paidAt)} (NY)</span>
                      )}
                      {p.transactionId && <span className="block text-[10px] text-white/30 font-mono break-all">{p.transactionId}</span>}
                    </td>
                    <td className="py-2.5 whitespace-nowrap">
                      {proof ? (
                        <a href={proof} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#E0C68E] hover:underline">
                          Screenshot <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : p.paymentMethod === "zelle" ? (
                        <span className="text-white/35 text-xs">{v.tone === "auto" ? "Not needed — bank alert" : "No screenshot"}</span>
                      ) : (
                        <span className="text-white/25">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2 border-b border-white/5 last:border-0 text-sm">
      <span className="text-white/50 shrink-0">{label}</span>
      <span className="text-right text-white min-w-0 break-words">{children}</span>
    </div>
  );
}

export default function BookingDetailPage() {
  const params = useParams();
  const pathname = usePathname() || "";
  const router = useRouter();
  const id = String(params?.id || "");
  const base = pathname.startsWith("/employee") ? "/employee" : "/admin";
  const fromCelebrations = pathname.includes("/celebrations/");
  const backHref = fromCelebrations ? `${base}/celebrations` : `${base}/bookings`;
  const backLabel = fromCelebrations ? "Back to celebrations" : "Back to bookings";

  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<GuestFilter>("all");
  const [editing, setEditing] = useState(false);

  const load = useCallback(
    async (quiet = false) => {
      if (!quiet) setRefreshing(true);
      try {
        const { data } = await api.get(`/admin/bookings/${id}/overview`);
        setData({ ...data, inviteLink: data.inviteLink ? toCurrentSiteUrl(data.inviteLink) : null });
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.message || "Could not load this booking");
      } finally {
        setRefreshing(false);
      }
    },
    [id]
  );

  useEffect(() => {
    if (!id) return;
    void load(true);
    const t = setInterval(() => void load(true), 30_000); // live door attendance
    return () => clearInterval(t);
  }, [id, load]);

  const guests = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.guests || []).filter((g) => {
      if (filter === "arrived" && !g.checkedIn) return false;
      if (filter === "not_arrived" && (g.checkedIn || g.status !== "approved")) return false;
      if (filter === "pending" && g.status !== "pending_approval") return false;
      if (!q) return true;
      return `${g.guestName} ${g.guestPhone} ${g.guestEmail || ""} ${g.passCode}`.toLowerCase().includes(q);
    });
  }, [data, query, filter]);

  if (error) {
    return (
      <div className="p-6 md:p-10 max-w-3xl mx-auto text-white space-y-4">
        <button onClick={() => router.push(backHref)} className="inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-white cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> {backLabel}
        </button>
        <p className="text-rose-300">{error}</p>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="py-32 flex justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#C8A96A]" />
      </div>
    );
  }

  const b = data.booking;
  const s = data.stats;
  const isPrivate = b.bookingType === "private_event";
  const pct = (n: number) => (s.capacity ? Math.max(0, Math.min(100, (n / s.capacity) * 100)) : 0);
  // What was actually received. An unpaid booking (no deposit yet, unverified Zelle, abandoned card checkout)
  // already has remainingAmount = total − planned deposit, so "total − remaining" would wrongly show the deposit as paid.
  const verifiedReceived = (b.paymentBreakdown || [])
    .filter((p: PaymentEntry) => p.status !== "pending")
    .reduce((sum: number, p: PaymentEntry) => sum + (Number(p.amount) || 0), 0);
  const neverPaid = data.payment ? data.payment.nothingPaid : b.paymentStatus === "pending_payment" && verifiedReceived === 0;
  const paid = data.payment
    ? data.payment.paid
    : b.paymentStatus === "pending_payment"
      ? verifiedReceived
      : Math.max(0, (b.totalAmount || 0) - (b.remainingAmount || 0));
  const remaining = data.payment
    ? data.payment.remaining
    : b.paymentStatus === "pending_payment"
      ? Math.max(0, (b.totalAmount || 0) - paid)
      : Number(b.remainingAmount || 0);
  const cancelReason: string | null = data.payment?.cancellationReason ?? b.cancellationReason ?? null;
  const statusCls =
    b.status === "confirmed" ? "bg-emerald-500/15 text-emerald-300" : b.status === "cancelled" ? "bg-rose-500/15 text-rose-300" : "bg-amber-500/15 text-amber-300";

  return (
    <div className="p-4 sm:p-6 md:p-10 max-w-6xl mx-auto text-white space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2">
          <button onClick={() => router.push(backHref)} className="inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-white cursor-pointer">
            <ArrowLeft className="w-4 h-4" /> {backLabel}
          </button>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-[#C8A96A]/15 text-[#E0C68E]">
              {isPrivate ? "Venue booking" : "Table booking"}
            </span>
            <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full ${statusCls}`}>{b.status}</span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-white/10 text-white/70">{nice(b.paymentStatus)}</span>
          </div>
          <h1 className="text-3xl font-headline italic">
            {b.customerName || b.user?.name}
            {isPrivate && b.occasion && <span className="text-[#E0C68E] capitalize"> · {nice(b.occasion)}</span>}
          </h1>
          <p className="text-xs text-white/45 font-mono">Booking #{String(b._id).slice(-6).toUpperCase()} · {b._id}</p>
        </div>
        <div className="self-start flex gap-2">
          <button
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#C8A96A]/15 hover:bg-[#C8A96A]/25 text-[#E0C68E] border border-[#C8A96A]/40 px-3 py-2 rounded-lg cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" /> Edit booking
          </button>
          <button
            onClick={() => load()}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 text-xs bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-2 rounded-lg cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
      </div>

      {editing && <EditBookingModal booking={b} onClose={() => setEditing(false)} onSaved={() => void load(true)} />}

      {/* Guests & attendance (venue bookings) */}
      {isPrivate && (
        <section className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <Tile label="Total slots" value={s.capacity} sub="Guests paid for" />
            <Tile label="Signed up" value={s.signedUp} sub={`${s.signUpRate}% of slots`} accent="#7FB0E8" />
            <Tile label="Still needed" value={s.spotsLeft} sub="Open spots to fill" accent={s.spotsLeft ? "#E0C68E" : "#6EE7B7"} />
            <Tile label="Arrived" value={s.arrived} sub={s.approved ? `${s.attendanceRate}% of approved` : "No guests yet"} accent="#E0C68E" />
            <Tile label="Not arrived yet" value={s.notArrived} sub={s.pendingApproval ? `${s.pendingApproval} awaiting host` : "Approved, not scanned"} />
          </div>

          {/* Slots bar: arrived / signed up / open */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-sm font-bold">Slots &amp; attendance</h2>
              <div className="flex gap-4 text-[11px] text-white/70">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm" style={{ background: C.arrived }} /> Arrived ({s.arrived})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm" style={{ background: C.signed }} /> Signed up, not here ({Math.max(0, s.signedUp - s.arrived)})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm" style={{ background: C.open }} /> Open ({s.spotsLeft})
                </span>
              </div>
            </div>
            <div
              className="flex h-4 rounded-full overflow-hidden gap-[2px]"
              style={{ background: C.surface }}
              role="img"
              aria-label={`${s.arrived} arrived, ${Math.max(0, s.signedUp - s.arrived)} signed up not arrived, ${s.spotsLeft} open of ${s.capacity} slots`}
            >
              {s.arrived > 0 && <div style={{ width: `${pct(s.arrived)}%`, background: C.arrived }} />}
              {s.signedUp - s.arrived > 0 && <div style={{ width: `${pct(s.signedUp - s.arrived)}%`, background: C.signed }} />}
              {s.spotsLeft > 0 && <div style={{ width: `${pct(s.spotsLeft)}%`, background: C.open }} />}
            </div>
            <p className="text-[11px] text-white/45">
              {s.signedUp} of {s.capacity} slots signed up · {s.arrived} checked in at the door · updates every 30 seconds
            </p>
            {data.inviteLink && (
              <div className="flex items-center gap-2 pt-1">
                <input readOnly value={data.inviteLink} className="flex-1 min-w-0 bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-[11px] font-mono text-white/70" />
                <button
                  onClick={() => navigator.clipboard.writeText(data.inviteLink!).then(() => toast.success("Invite link copied"))}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
              </div>
            )}
            {!data.invitesActive && <p className="text-[11px] text-amber-200">Invites are off until the deposit is paid (or a Zelle screenshot is submitted).</p>}
          </div>

          {/* Guest list */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
            <div className="p-4 border-b border-white/10 flex flex-col md:flex-row gap-3 md:items-center justify-between">
              <h2 className="text-sm font-bold">Guest list ({data.guests.length})</h2>
              <div className="flex flex-col sm:flex-row gap-2">
                <label className="flex items-center gap-2 rounded-lg bg-black/30 border border-white/10 focus-within:border-[#C8A96A] px-3">
                  <Search className="w-3.5 h-3.5 text-white/40" />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, phone, pass…" className="bg-transparent py-2 text-xs outline-none w-44" />
                </label>
                <div className="flex gap-1 overflow-x-auto">
                  {(
                    [
                      ["all", "All"],
                      ["arrived", "Arrived"],
                      ["not_arrived", "Not arrived"],
                      ["pending", "Awaiting host"]
                    ] as const
                  ).map(([k, l]) => (
                    <button
                      key={k}
                      onClick={() => setFilter(k)}
                      className={`shrink-0 px-3 py-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        filter === k ? "border-[#C8A96A] bg-[#C8A96A]/15 text-[#E0C68E]" : "border-white/10 text-white/50 hover:text-white"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {guests.length === 0 ? (
              <p className="p-8 text-center text-xs text-white/45">
                {data.guests.length === 0 ? "No guests have signed up from the invite link yet." : "No guests match this filter."}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs min-w-[720px]">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-wider text-white/45 border-b border-white/10 text-left">
                      <th className="px-4 py-3 font-bold">#</th>
                      <th className="px-4 py-3 font-bold">Guest</th>
                      <th className="px-4 py-3 font-bold">Phone</th>
                      <th className="px-4 py-3 font-bold">Pass</th>
                      <th className="px-4 py-3 font-bold">Status</th>
                      <th className="px-4 py-3 font-bold">Attendance</th>
                      <th className="px-4 py-3 font-bold">Signed up</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {guests.map((g, i) => (
                      <tr key={g._id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3 text-white/40 tabular-nums">{i + 1}</td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-white">{g.guestName}</p>
                          {g.guestEmail && <p className="text-white/40">{g.guestEmail}</p>}
                        </td>
                        <td className="px-4 py-3 font-mono text-white/70">
                          <a href={`tel:${g.guestPhone}`} className="hover:text-white">
                            {g.guestPhone}
                          </a>
                        </td>
                        <td className="px-4 py-3 font-mono text-[#C8A96A]">{g.passCode}</td>
                        <td className="px-4 py-3">
                          {g.status === "approved" ? (
                            <span className="text-emerald-300">Approved</span>
                          ) : g.status === "pending_approval" ? (
                            <span className="text-amber-300">Awaiting host</span>
                          ) : g.status === "cancelled" ? (
                            <span className="text-white/50">Not attending</span>
                          ) : g.status === "removed" ? (
                            <span className="text-white/50">Removed by host</span>
                          ) : (
                            <span className="text-rose-300 inline-flex items-center gap-1">
                              <XCircle className="w-3.5 h-3.5" /> Rejected
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {g.checkedIn ? (
                            <span className="inline-flex items-center gap-1 text-[#E0C68E] font-semibold">
                              <UserCheck className="w-3.5 h-3.5" />
                              {g.checkedInAt ? new Date(g.checkedInAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "Arrived"}
                              {g.checkedInByName && <span className="font-normal text-white/40"> · {g.checkedInByName}</span>}
                            </span>
                          ) : (
                            <span className="text-white/35">Not arrived</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-white/45">
                          {new Date(g.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Booking details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="text-sm font-bold mb-2 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-[#C8A96A]" /> Event
          </h2>
          <Row label="Date">
            {new Date(b.bookingDate).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}
          </Row>
          <Row label="Time">
            {formatTimeTo12Hour(b.bookingTime)}
            {b.eventEndTime ? ` – ${b.eventEndTime}` : ""}
          </Row>
          {isPrivate && <Row label="Duration">{b.durationHours} hours</Row>}
          <Row label="Guests">{b.partySize}</Row>
          {!isPrivate && <Row label="Tables">{(b.tables || []).map((t: any) => `T-${t.tableNumber}`).join(", ") || "—"}</Row>}
          {isPrivate && <Row label="Occasion">{nice(b.occasion) || "—"}</Row>}
          {b.complimentaryDrinks ? <Row label="Complimentary drinks">{b.complimentaryDrinks}</Row> : null}
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="text-sm font-bold mb-2 flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-[#C8A96A]" /> Host / customer
          </h2>
          <Row label="Name">{b.customerName || b.user?.name || "—"}</Row>
          <Row label="Phone">
            {b.customerPhone ? (
              <a href={`tel:${b.customerPhone}`} className="inline-flex items-center gap-1 hover:text-[#E0C68E]">
                <Phone className="w-3.5 h-3.5" /> {b.customerPhone}
              </a>
            ) : (
              "—"
            )}
          </Row>
          <Row label="Email">
            {b.customerEmail ? (
              <a href={`mailto:${b.customerEmail}`} className="inline-flex items-center gap-1 hover:text-[#E0C68E]">
                <Mail className="w-3.5 h-3.5" /> {b.customerEmail}
              </a>
            ) : (
              "—"
            )}
          </Row>
          {b.couponCode && <Row label="Coupon">{b.couponCode}{b.promoterName ? ` (${b.promoterName})` : ""}</Row>}
          {b.notes && <Row label="Notes">{b.notes}</Row>}
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="text-sm font-bold mb-2 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#C8A96A]" /> Payment
          </h2>
          <Row label="Total">{money(b.totalAmount)}</Row>
          {b.discountApplied ? <Row label="Discount">−{money(b.discountApplied)}</Row> : null}
          <Row label="Paid">
            {neverPaid ? <span className="text-rose-300 font-semibold">Not paid ($0.00)</span> : money(paid)}
          </Row>
          <Row label="Remaining">{money(remaining)}</Row>
          {b.status === "cancelled" && cancelReason && (
            <Row label="Cancelled">
              <span className="text-rose-300">{cancelReason}</span>
            </Row>
          )}
          <Row label={neverPaid ? "Method chosen" : "Method"}>
            {({ zelle: "Zelle", cash: "Cash", bank_transfer: "Bank transfer", other: "Other" } as Record<string, string>)[b.paymentMethod] || "Card"}
          </Row>
          {b.paymentMethod === "zelle" && <Row label="Zelle status">{nice(b.zelleVerificationStatus) || "—"}</Row>}
          {b.zelleProofUrl && (
            <Row label="Zelle screenshot">
              <a href={b.zelleProofUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#E0C68E] hover:underline">
                View <ExternalLink className="w-3 h-3" />
              </a>
            </Row>
          )}
          {b.zelleNotes && <Row label="Zelle note">{b.zelleNotes}</Row>}
        </div>
      </div>

      <PaymentHistory booking={{ ...b, remainingAmount: remaining }} />

      {isPrivate && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="text-sm font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C8A96A]" /> Add-ons
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="rounded-lg bg-black/20 border border-white/10 p-3">
              <p className="text-white/45">DJ</p>
              <p className="font-semibold mt-0.5">{b.needDj ? "Yes" : "No"}</p>
            </div>
            <div className="rounded-lg bg-black/20 border border-white/10 p-3">
              <p className="text-white/45">Photographer</p>
              <p className="font-semibold mt-0.5">{b.needPhotographer ? `Yes · ${b.photographerHours || 2}h` : "No"}</p>
            </div>
            <div className="rounded-lg bg-black/20 border border-white/10 p-3">
              <p className="text-white/45">Catering</p>
              <p className="font-semibold mt-0.5">{CATERING_LABEL_MAP[b.cateringMenu] || nice(b.cateringMenu) || "None"}</p>
            </div>
            <div className="rounded-lg bg-black/20 border border-white/10 p-3">
              <p className="text-white/45">Decoration</p>
              <p className="font-semibold mt-0.5">{b.needDecoration ? nice(b.decorationStyle) || "Yes" : "No"}</p>
            </div>
          </div>
        </div>
      )}

      <p className="text-[11px] text-white/35 flex items-center gap-1.5">
        <CheckCircle2 className="w-3.5 h-3.5" /> Guests are marked as arrived when staff scan their pass in{" "}
        <Link href={`${base}/check-in`} className="underline hover:text-white">
          Door QR Check-In
        </Link>
        .
      </p>
    </div>
  );
}
