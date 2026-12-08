"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft, Check, Loader2, Mail, MessageSquare, Pause, Phone, PhoneCall, Play, Trash2, X } from "lucide-react";
import api from "@/lib/axios";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { DynamicFieldsView, inputCls, labelCls } from "../DynamicFields";
import { BOOKING_STATUS, DAYS, MODE_LABEL, ProfileField, VENDOR_STATUS, VendorBookingStatus, VendorRates, apiError, dateLabel, money } from "../types";

interface Preview {
  guests: number;
  options: Array<{ name: string; basis: string; isStandard: boolean; needsQuote: boolean; customerPrice: number; vendorPayout: number; commission: number }>;
}
interface Detail {
  vendor: any;
  category: { name: string; profileFields: ProfileField[]; markupPct: number } | null;
  lastLoginAt?: string;
  markupPct: number | null;
  livePreview: Preview[];
  pendingPreview: Preview[] | null;
  bookings: Array<{ _id: string; bookingNumber: string; status: VendorBookingStatus; date: string; customerName: string; customerPrice: number; vendorPayout: number }>;
}

const NOTE_LABEL: Record<string, string> = {
  call: "📞 Call",
  note: "📝 Note",
  activated: "✅ Activated",
  rejected: "❌ Rejected",
  info_requested: "❓ Info requested",
  rates_approved: "💲 Rates approved",
  rates_rejected: "💲 Rates rejected",
  paused: "⏸ Paused",
  resumed: "▶ Resumed"
};

const RatesTable = ({ title, rates, preview }: { title: string; rates?: VendorRates; preview: Preview[] | null }) => (
  <div className="space-y-3">
    <p className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#C8A96A]/80">{title}</p>
    {rates && (
      <ul className="text-sm text-white/80 space-y-1">
        {rates.standardOptIn && <li>✓ Offers Tropica standard packages</li>}
        {rates.services.map((s, i) => (
          <li key={i}>
            <strong className="text-white">{s.name}</strong> — {s.mode === "quote" ? "custom quote" : `earns ${money(s.payout)} (${MODE_LABEL[s.mode].toLowerCase()})`}
            {s.mode === "flat" && s.includedHours ? `, ${s.includedHours}h` : ""} · {s.minGuests}–{s.maxGuests} guests
            {s.description && <span className="block text-xs text-white/45">{s.description}</span>}
          </li>
        ))}
      </ul>
    )}
    {preview && (
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="text-white/40 text-left">
            <tr>
              <th className="py-1.5 pr-3">Event (5h)</th>
              <th className="pr-3">Package</th>
              <th className="pr-3 text-right">Customer pays</th>
              <th className="pr-3 text-right">Vendor gets</th>
              <th className="text-right">Tropica</th>
            </tr>
          </thead>
          <tbody className="text-white/80">
            {preview.flatMap((p) =>
              p.options.length
                ? p.options.map((o, i) => (
                    <tr key={`${p.guests}-${i}`} className="border-t border-white/5">
                      <td className="py-1.5 pr-3">{i === 0 ? `${p.guests} guests` : ""}</td>
                      <td className="pr-3">
                        {o.name} <span className="text-white/35">{o.basis}</span>
                      </td>
                      <td className="pr-3 text-right">{o.needsQuote ? "quote" : money(o.customerPrice)}</td>
                      <td className="pr-3 text-right">{o.needsQuote ? "—" : money(o.vendorPayout)}</td>
                      <td className="text-right text-[#E3C281]">{o.needsQuote ? "—" : money(o.commission)}</td>
                    </tr>
                  ))
                : [
                    <tr key={p.guests} className="border-t border-white/5">
                      <td className="py-1.5 pr-3">{p.guests} guests</td>
                      <td colSpan={4} className="text-white/35">
                        No package fits
                      </td>
                    </tr>
                  ]
            )}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

/** Admin/staff: review one vendor — call, take notes, activate/reject, approve rate changes. */
export default function AdminVendorDetailPage({ id }: { id: string }) {
  const router = useRouter();
  const base = usePathname().startsWith("/employee") ? "/employee" : "/admin";
  const role = useAuthStore((s) => s.user?.role);
  const isAdmin = role === "admin" || role === "owner";
  const [d, setD] = useState<Detail | null>(null);
  const [noteText, setNoteText] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [markup, setMarkup] = useState<string>("");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/admin/vendors/${id}`);
      setD(data);
      setMarkup(data.vendor.markupPctOverride != null ? String(data.vendor.markupPctOverride) : "");
    } catch (err) {
      toast.error(apiError(err, "Couldn't load vendor"));
    }
  }, [id]);
  useEffect(() => {
    void load();
  }, [load]);

  const run = async (key: string, fn: () => Promise<{ data: { message: string } }>) => {
    setBusy(key);
    try {
      const { data } = await fn();
      toast.success(data.message);
      setReason("");
      setNoteText("");
      await load();
    } catch (err) {
      toast.error(apiError(err, "Something went wrong"));
    } finally {
      setBusy(null);
    }
  };

  if (!d) {
    return (
      <div className="py-24 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#C8A96A]" />
      </div>
    );
  }
  const v = d.vendor;
  const st = VENDOR_STATUS[v.status];
  const reviewing = v.status === "pending" || v.status === "info_requested";

  const btn = "flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold disabled:opacity-50";

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-6 min-h-screen">
      <Link href={`${base}/vendors`} className="inline-flex items-center gap-1.5 text-sm text-white/60 hover:text-white">
        <ArrowLeft className="w-4 h-4" /> All vendors
      </Link>

      <div className="flex flex-wrap items-center gap-5">
        {v.photoUrl ? (
          <img src={v.photoUrl} alt="" className="w-20 h-20 rounded-full object-cover border border-white/10" />
        ) : (
          <span className="w-20 h-20 rounded-full bg-[#C8A96A]/15 text-[#C8A96A] flex items-center justify-center font-headline text-3xl">{v.businessName.charAt(0)}</span>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#C8A96A]">{d.category?.name}</p>
          <h1 className="font-headline italic text-3xl md:text-4xl text-white">{v.businessName}</h1>
          <p className="text-sm text-white/60 flex flex-wrap gap-x-4">
            <span>{v.contactName}</span>
            <a href={`tel:${v.phone}`} className="flex items-center gap-1 text-[#E3C281] underline">
              <Phone className="w-3.5 h-3.5" /> {v.phone}
            </a>
            <a href={`mailto:${v.email}`} className="flex items-center gap-1">
              <Mail className="w-3.5 h-3.5" /> {v.email}
            </a>
          </p>
          <p className="text-xs text-white/35 mt-1">
            Applied {new Date(v.createdAt).toLocaleString()} · {d.lastLoginAt ? `last login ${new Date(d.lastLoginAt).toLocaleString()}` : "hasn't logged in since signup"}
          </p>
        </div>
        <span className={cn("rounded-full px-3 py-1 text-xs font-bold", st?.cls)}>{st?.label}</span>
      </div>

      {/* Decision panel */}
      <div className="rounded-2xl border border-[#C8A96A]/30 bg-[#C8A96A]/[0.06] p-5 space-y-4">
        {reviewing && (
          <p className="text-sm text-white/80">
            <strong className="text-white">Step 1:</strong> call {v.contactName.split(" ")[0]} at{" "}
            <a href={`tel:${v.phone}`} className="text-[#E3C281] underline">
              {v.phone}
            </a>{" "}
            and log the call below. <strong className="text-white">Step 2:</strong> activate the profile (this also approves their rates) — or ask for more info / reject.
          </p>
        )}
        {v.statusReason && <p className="text-xs text-white/60">Current note to vendor: {v.statusReason}</p>}
        <div>
          <label className={labelCls}>Reason / message to the vendor (needed for reject or info request)</label>
          <input className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          {reviewing && (
            <>
              <button
                type="button"
                disabled={!!busy}
                onClick={() => run("activate", () => api.post(`/admin/vendors/${id}/status`, { action: "activate", reason }))}
                className={cn(btn, "bg-emerald-500/90 hover:bg-emerald-500 text-white")}
              >
                {busy === "activate" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Activate profile
              </button>
              <button
                type="button"
                disabled={!!busy}
                onClick={() => run("info", () => api.post(`/admin/vendors/${id}/status`, { action: "request_info", reason }))}
                className={cn(btn, "border border-sky-400/40 text-sky-200")}
              >
                <MessageSquare className="w-4 h-4" /> Request more info
              </button>
              <button
                type="button"
                disabled={!!busy}
                onClick={() => run("reject", () => api.post(`/admin/vendors/${id}/status`, { action: "reject", reason }))}
                className={cn(btn, "border border-rose-400/40 text-rose-200")}
              >
                <X className="w-4 h-4" /> Reject
              </button>
            </>
          )}
          {v.status === "active" && (
            <button type="button" disabled={!!busy} onClick={() => run("pause", () => api.post(`/admin/vendors/${id}/status`, { action: "pause", reason }))} className={cn(btn, "border border-white/20 text-white/80")}>
              <Pause className="w-4 h-4" /> Pause (hide from customers)
            </button>
          )}
          {v.status === "paused" && (
            <button type="button" disabled={!!busy} onClick={() => run("resume", () => api.post(`/admin/vendors/${id}/status`, { action: "resume" }))} className={cn(btn, "bg-emerald-500/90 text-white")}>
              <Play className="w-4 h-4" /> Resume
            </button>
          )}
          {v.status === "rejected" && (
            <button type="button" disabled={!!busy} onClick={() => run("activate", () => api.post(`/admin/vendors/${id}/status`, { action: "activate", reason }))} className={cn(btn, "bg-emerald-500/90 text-white")}>
              <Check className="w-4 h-4" /> Activate anyway
            </button>
          )}
          {v.status === "active" && (
            <Link href={`/vendors/${v.slug}`} target="_blank" className="self-center text-xs text-[#C8A96A] underline ml-2">
              View public profile
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {/* Rates */}
          <section className="rounded-2xl border border-white/10 bg-[#0d1612]/80 p-5 space-y-5">
            <h2 className="font-headline text-xl text-white">Rates &amp; packages</h2>
            {v.pendingRates && (
              <div className="rounded-xl border border-sky-500/30 bg-sky-500/[0.06] p-4 space-y-4">
                <RatesTable title={reviewing ? "Submitted with application (approved when you activate)" : "Waiting for approval"} rates={v.pendingRates} preview={d.pendingPreview} />
                {!reviewing && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={!!busy}
                      onClick={() => run("rates-ok", () => api.post(`/admin/vendors/${id}/rates`, { approve: true }))}
                      className={cn(btn, "bg-emerald-500/90 text-white")}
                    >
                      <Check className="w-4 h-4" /> Approve new rates
                    </button>
                    <button
                      type="button"
                      disabled={!!busy}
                      onClick={() => run("rates-no", () => api.post(`/admin/vendors/${id}/rates`, { approve: false, reason }))}
                      className={cn(btn, "border border-rose-400/40 text-rose-200")}
                    >
                      <X className="w-4 h-4" /> Reject (uses the reason above)
                    </button>
                  </div>
                )}
              </div>
            )}
            {(v.status === "active" || v.status === "paused") && <RatesTable title="Live now" rates={v.rates} preview={d.livePreview} />}
            {isAdmin && (
              <div className="flex items-end gap-2 max-w-sm">
                <div className="flex-1">
                  <label className={labelCls}>Markup for this vendor % (blank = category {d.category?.markupPct}%)</label>
                  <input type="number" min={0} className={inputCls} value={markup} onChange={(e) => setMarkup(e.target.value)} />
                </div>
                <button
                  type="button"
                  disabled={!!busy}
                  onClick={() => run("markup", () => api.patch(`/admin/vendors/${id}/markup`, { markupPct: markup === "" ? null : Number(markup) }))}
                  className="rounded-xl border border-[#C8A96A]/50 px-4 py-2.5 text-sm text-[#C8A96A] font-bold"
                >
                  Save
                </button>
              </div>
            )}
          </section>

          {/* Profile */}
          <section className="rounded-2xl border border-white/10 bg-[#0d1612]/80 p-5 space-y-5">
            <h2 className="font-headline text-xl text-white">Profile</h2>
            {v.bio && <p className="text-sm text-white/80 whitespace-pre-line">{v.bio}</p>}
            {d.category && <DynamicFieldsView fields={d.category.profileFields} details={v.details || {}} />}
            <dl className="grid gap-3 sm:grid-cols-2 text-sm">
              {[
                ["Based in", v.baseCity],
                ["Serves", v.serviceArea],
                ["Experience", v.yearsExperience != null ? `${v.yearsExperience} years` : ""],
                ["Event size", `${v.minGuests}–${v.maxGuests} guests`],
                ["Works on", (v.availableDays || []).map((x: number) => DAYS[x]).join(", ")],
                ["Instagram", v.instagram],
                ["Website", v.website]
              ]
                .filter(([, val]) => val)
                .map(([k, val]) => (
                  <div key={k as string}>
                    <dt className="text-[11px] uppercase tracking-[0.15em] font-bold text-[#C8A96A]/70">{k}</dt>
                    <dd className="text-white/85">{val}</dd>
                  </div>
                ))}
            </dl>
            {!!v.photos?.length && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {v.photos.map((p: string) => (
                  <a key={p} href={p} target="_blank" rel="noreferrer">
                    <img src={p} alt="" className="aspect-square object-cover rounded-lg border border-white/10" />
                  </a>
                ))}
              </div>
            )}
            {!!v.videoLinks?.length && (
              <ul className="text-sm space-y-1">
                {v.videoLinks.map((u: string) => (
                  <li key={u}>
                    <a href={u} target="_blank" rel="noreferrer" className="text-[#C8A96A] underline break-all">
                      {u}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {!!d.bookings.length && (
            <section className="rounded-2xl border border-white/10 bg-[#0d1612]/80 p-5 space-y-3">
              <h2 className="font-headline text-xl text-white">Bookings</h2>
              {d.bookings.map((b) => (
                <div key={b._id} className="flex flex-wrap items-center justify-between gap-2 text-sm border-t border-white/5 pt-2">
                  <span className="text-white/80">
                    {b.bookingNumber} · {dateLabel(b.date)} · {b.customerName}
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="text-white/60">
                      {money(b.customerPrice)} / vendor {money(b.vendorPayout)}
                    </span>
                    <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-bold", BOOKING_STATUS[b.status].cls)}>{BOOKING_STATUS[b.status].label}</span>
                  </span>
                </div>
              ))}
            </section>
          )}
        </div>

        {/* Call log */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-[#0d1612]/80 p-5 space-y-3">
            <h2 className="font-headline text-xl text-white">Call log &amp; notes</h2>
            <textarea rows={3} className={inputCls} placeholder="What did you talk about?" value={noteText} onChange={(e) => setNoteText(e.target.value)} />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!!busy || !noteText.trim()}
                onClick={() => run("call", () => api.post(`/admin/vendors/${id}/notes`, { kind: "call", text: noteText }))}
                className={cn(btn, "bg-[#C8A96A] text-[#0d1612]")}
              >
                <PhoneCall className="w-4 h-4" /> Log call
              </button>
              <button
                type="button"
                disabled={!!busy || !noteText.trim()}
                onClick={() => run("note", () => api.post(`/admin/vendors/${id}/notes`, { kind: "note", text: noteText }))}
                className={cn(btn, "border border-white/20 text-white/80")}
              >
                Add note
              </button>
            </div>
            <ul className="space-y-3 pt-2">
              {[...(v.adminNotes || [])].reverse().map((n: any) => (
                <li key={n._id} className="text-xs border-t border-white/5 pt-2">
                  <p className="text-white/80">
                    <strong>{NOTE_LABEL[n.kind] || n.kind}</strong> · {n.byName || "System"}
                  </p>
                  <p className="text-white/40">{new Date(n.at).toLocaleString()}</p>
                  {n.text && <p className="text-white/70 mt-0.5 whitespace-pre-line">{n.text}</p>}
                </li>
              ))}
              {!v.adminNotes?.length && <li className="text-xs text-white/40">No calls logged yet.</li>}
            </ul>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={async () => {
                if (!confirm(`Delete ${v.businessName} and their login? This can't be undone.`)) return;
                try {
                  await api.delete(`/admin/vendors/${id}`);
                  toast.success("Vendor deleted");
                  router.push(`${base}/vendors`);
                } catch (err) {
                  toast.error(apiError(err, "Couldn't delete"));
                }
              }}
              className="flex items-center gap-1.5 text-xs text-rose-300/80 hover:text-rose-300"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete vendor
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
