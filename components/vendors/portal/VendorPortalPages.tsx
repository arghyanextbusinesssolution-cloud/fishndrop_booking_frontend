"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { AlertTriangle, CalendarDays, Camera, Check, Clock, ExternalLink, ImagePlus, Inbox, Loader2, Trash2, Users, X } from "lucide-react";
import api from "@/lib/axios";
import { cn } from "@/lib/utils";
import { resizeImageFile } from "@/lib/imageResize";
import { PortalHeader, Tabs } from "@/components/marketplace/partner/shared";
import { DynamicFieldsForm, inputCls, labelCls } from "../DynamicFields";
import { RatesEditor } from "../RatesEditor";
import { BOOKING_STATUS, DAYS, MODE_LABEL, VENDOR_STATUS, VendorBookingStatus, VendorRates, apiError, dateLabel, money, time12 } from "../types";
import { useVendorMe } from "./useVendorMe";

const EYEBROW = "Vendor Portal";
const Wrap = ({ children }: { children: React.ReactNode }) => <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-6 min-h-screen">{children}</div>;
const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("rounded-2xl border border-white/10 bg-[#0d1612]/80 p-5 sm:p-6", className)}>{children}</div>
);
const Spinner = () => (
  <div className="py-20 flex justify-center">
    <Loader2 className="w-6 h-6 animate-spin text-[#C8A96A]" />
  </div>
);
const SaveBtn = ({ busy, onClick, label = "Save changes" }: { busy: boolean; onClick: () => void; label?: string }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={busy}
    className="flex items-center gap-2 rounded-full bg-[#C8A96A] text-[#0d1612] px-6 py-2.5 font-bold text-sm hover:bg-[#d8b97a] disabled:opacity-60"
  >
    {busy && <Loader2 className="w-4 h-4 animate-spin" />} {label}
  </button>
);

/** Banner explaining where the vendor's application stands. */
const StatusBanner = ({ status, reason }: { status: string; reason?: string }) => {
  if (status === "active") return null;
  const copy: Record<string, string> = {
    pending: "Your application is being reviewed. Our team will call you, then activate your profile. Until then customers can't see you.",
    info_requested: "Tropica needs a bit more information before activating you. Update your profile and we'll review it again.",
    rejected: "Your application wasn't approved.",
    paused: "Your profile is paused and hidden from customers. Contact Tropica to resume."
  };
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
      <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0" />
      <div>
        <p>{copy[status] || ""}</p>
        {reason && <p className="mt-1 text-amber-200/80">Note from Tropica: {reason}</p>}
      </div>
    </div>
  );
};

/* ═══ Dashboard ═══════════════════════════════════════════════════════ */

export function VendorDashboardPage() {
  const { data, error } = useVendorMe();
  if (error) return <Wrap><p className="text-rose-300">{error}</p></Wrap>;
  if (!data) return <Spinner />;
  const { vendor, stats, category, preview } = data;
  const st = VENDOR_STATUS[vendor.status];
  return (
    <Wrap>
      <PortalHeader
        eyebrow={EYEBROW}
        title={vendor.businessName}
        subtitle={`${category?.name || "Vendor"} · ${vendor.baseCity || ""}`}
        action={<span className={cn("rounded-full px-3 py-1 text-xs font-bold", st?.cls)}>{st?.label}</span>}
      />
      <StatusBanner status={vendor.status} reason={vendor.statusReason} />
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Requests waiting", value: stats.openRequests, href: "/vendor-portal/requests" },
          { label: "Upcoming gigs", value: stats.upcoming, href: "/vendor-portal/bookings" },
          { label: "Payout pending", value: money(stats.payoutPending) },
          { label: "Paid out", value: money(stats.payoutPaid) }
        ].map((s) => (
          <Card key={s.label}>
            <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/40">{s.label}</p>
            <p className="mt-2 font-headline text-3xl text-[#E3C281]">{s.value}</p>
            {s.href && (
              <Link href={s.href} className="text-xs text-[#C8A96A] underline">
                View
              </Link>
            )}
          </Card>
        ))}
      </div>
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-xl text-white">How customers see your prices</h2>
          <Link href="/vendor-portal/rates" className="text-xs text-[#C8A96A] underline">
            Edit rates
          </Link>
        </div>
        <p className="text-xs text-white/50">Example for a 5-hour event with {Math.max(vendor.minGuests, 30)} guests{vendor.pendingRates ? " (including rates waiting for approval)" : ""}.</p>
        {!preview.length && <p className="text-sm text-white/40">No packages fit this event size.</p>}
        <div className="divide-y divide-white/5">
          {preview.map((o) => (
            <div key={o.key} className="py-2.5 flex items-center justify-between gap-4 text-sm">
              <div>
                <p className="text-white">{o.name}</p>
                <p className="text-xs text-white/40">{o.basis}</p>
              </div>
              {o.needsQuote ? (
                <span className="text-white/50 text-xs">Quote</span>
              ) : (
                <div className="text-right">
                  <p className="text-[#E3C281] font-semibold">{money(o.customerPrice)}</p>
                  <p className="text-[11px] text-white/45">you earn {money(o.vendorPayout)}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
      {vendor.status === "active" && (
        <Link href={`/vendors/${vendor.slug}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm text-[#C8A96A] underline">
          View my public profile <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      )}
    </Wrap>
  );
}

/* ═══ Profile ═════════════════════════════════════════════════════════ */

export function VendorProfilePage() {
  const { data, error, setData } = useVendorMe();
  const [form, setForm] = useState<Record<string, any> | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data && !form) {
      const v = data.vendor;
      setForm({
        businessName: v.businessName,
        contactName: v.contactName,
        phone: v.phone,
        bio: v.bio || "",
        yearsExperience: v.yearsExperience ?? "",
        instagram: v.instagram || "",
        website: v.website || "",
        baseCity: v.baseCity || "",
        serviceArea: v.serviceArea || "",
        minGuests: v.minGuests,
        maxGuests: v.maxGuests,
        details: v.details || {},
        photoUrl: v.photoUrl || "",
        photos: v.photos || [],
        videoLinks: (v.videoLinks || []).join("\n")
      });
    }
  }, [data, form]);

  if (error) return <Wrap><p className="text-rose-300">{error}</p></Wrap>;
  if (!data || !form || !data.category) return <Spinner />;
  const set = (k: string, v: unknown) => setForm({ ...form, [k]: v });

  const addImages = async (files: FileList | null, single = false) => {
    if (!files?.length) return;
    try {
      if (single) return set("photoUrl", await resizeImageFile(files[0], 700));
      const next: string[] = [];
      for (const f of Array.from(files).slice(0, 12 - form.photos.length)) next.push(await resizeImageFile(f, 1400, 0.82));
      set("photos", [...form.photos, ...next]);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const save = async () => {
    setBusy(true);
    try {
      const { data: res } = await api.patch("/vendors/portal/profile", { ...form, videoLinks: String(form.videoLinks).split(/\s+/).filter(Boolean) }, { timeout: 90000 });
      toast.success(res.message);
      setData({ ...data, vendor: res.vendor });
      setForm({ ...form, photoUrl: res.vendor.photoUrl || "", photos: res.vendor.photos || [] });
    } catch (err) {
      toast.error(apiError(err, "Couldn't save"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Wrap>
      <PortalHeader eyebrow={EYEBROW} title="My Profile" subtitle="What customers see on your card and profile page. Changes here go live right away." action={<SaveBtn busy={busy} onClick={save} />} />
      <StatusBanner status={data.vendor.status} reason={data.vendor.statusReason} />
      <Card className="space-y-5">
        <div className="flex items-center gap-5">
          <label className="relative w-24 h-24 rounded-full border-2 border-dashed border-[#C8A96A]/50 flex items-center justify-center cursor-pointer overflow-hidden shrink-0">
            {form.photoUrl ? <img src={form.photoUrl} alt="" className="w-full h-full object-cover" /> : <Camera className="w-7 h-7 text-[#C8A96A]" />}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => void addImages(e.target.files, true)} />
          </label>
          <p className="text-xs text-white/50">Tap to change your profile photo.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            ["businessName", "Business / stage name"],
            ["contactName", "Your name"],
            ["phone", "Phone"],
            ["baseCity", "Based in"],
            ["instagram", "Instagram"],
            ["website", "Website"]
          ].map(([k, l]) => (
            <div key={k}>
              <label className={labelCls}>{l}</label>
              <input className={inputCls} value={form[k]} onChange={(e) => set(k, e.target.value)} />
            </div>
          ))}
          <div className="sm:col-span-2">
            <label className={labelCls}>Areas you serve</label>
            <input className={inputCls} value={form.serviceArea} onChange={(e) => set("serviceArea", e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Years of experience</label>
            <input type="number" className={inputCls} value={form.yearsExperience} onChange={(e) => set("yearsExperience", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Min guests</label>
              <input type="number" className={inputCls} value={form.minGuests} onChange={(e) => set("minGuests", e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Max guests</label>
              <input type="number" className={inputCls} value={form.maxGuests} onChange={(e) => set("maxGuests", e.target.value)} />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Bio</label>
            <textarea rows={4} className={inputCls} value={form.bio} onChange={(e) => set("bio", e.target.value)} />
          </div>
        </div>
      </Card>
      <Card className="space-y-4">
        <h2 className="font-headline text-xl text-white">{data.category.name} details</h2>
        <DynamicFieldsForm fields={data.category.profileFields} value={form.details} onChange={(d) => set("details", d)} />
      </Card>
      <Card className="space-y-4">
        <h2 className="font-headline text-xl text-white">Photos &amp; videos</h2>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {form.photos.map((p: string, i: number) => (
            <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-white/10">
              <img src={p} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                aria-label="Remove"
                onClick={() => set("photos", form.photos.filter((_: string, j: number) => j !== i))}
                className="absolute top-1 right-1 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          {form.photos.length < 12 && (
            <label className="aspect-square rounded-xl border-2 border-dashed border-white/15 flex items-center justify-center text-white/40 cursor-pointer hover:border-[#C8A96A]/50">
              <ImagePlus className="w-6 h-6" />
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => void addImages(e.target.files)} />
            </label>
          )}
        </div>
        <div>
          <label className={labelCls}>Video links (one per line)</label>
          <textarea rows={3} className={inputCls} value={form.videoLinks} onChange={(e) => set("videoLinks", e.target.value)} />
        </div>
      </Card>
      <div className="flex justify-end">
        <SaveBtn busy={busy} onClick={save} />
      </div>
    </Wrap>
  );
}

/* ═══ Rates ═══════════════════════════════════════════════════════════ */

export function VendorRatesPage() {
  const { data, error, setData } = useVendorMe();
  const [rates, setRates] = useState<VendorRates | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data && !rates) {
      const src = data.vendor.pendingRates || data.vendor.rates;
      setRates({ services: (src?.services || []).map((s) => ({ ...s })), standardOptIn: Boolean(src?.standardOptIn) });
    }
  }, [data, rates]);

  if (error) return <Wrap><p className="text-rose-300">{error}</p></Wrap>;
  if (!data || !rates || !data.category) return <Spinner />;
  const live = data.vendor.status === "active" || data.vendor.status === "paused";

  const submit = async () => {
    setBusy(true);
    try {
      const { data: res } = await api.put("/vendors/portal/rates", { rates: { ...rates, services: rates.services.filter((s) => s.name.trim()) } });
      toast.success(res.message);
      setData({ ...data, vendor: res.vendor });
    } catch (err) {
      toast.error(apiError(err, "Couldn't save your rates"));
    } finally {
      setBusy(false);
    }
  };
  const withdraw = async () => {
    try {
      const { data: res } = await api.delete("/vendors/portal/rates/pending");
      toast.success(res.message);
      setData({ ...data, vendor: res.vendor });
      setRates({ services: res.vendor.rates.services, standardOptIn: res.vendor.rates.standardOptIn });
    } catch (err) {
      toast.error(apiError(err, "Couldn't withdraw"));
    }
  };

  return (
    <Wrap>
      <PortalHeader
        eyebrow={EYEBROW}
        title="Rates & Packages"
        subtitle={live ? "Price changes are checked by Tropica before going live. Your current prices stay live until then." : "These rates are reviewed together with your application."}
        action={<SaveBtn busy={busy} onClick={submit} label={live ? "Send for approval" : "Save rates"} />}
      />
      {live && data.vendor.pendingRates && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4 text-sm text-sky-100">
          <span className="flex items-center gap-2">
            <Clock className="w-4 h-4" /> Rate change waiting for Tropica approval
            {data.vendor.pendingRates.submittedAt ? ` (sent ${new Date(data.vendor.pendingRates.submittedAt).toLocaleDateString()})` : ""}.
          </span>
          <button type="button" onClick={withdraw} className="text-xs underline">
            Withdraw change
          </button>
        </div>
      )}
      {live && (
        <Card className="space-y-2">
          <p className="text-[11px] uppercase tracking-[0.2em] font-bold text-white/40">Live now</p>
          {data.vendor.rates.standardOptIn && <p className="text-sm text-white">✓ Tropica standard packages</p>}
          {data.vendor.rates.services.map((s) => (
            <p key={s._id || s.name} className="text-sm text-white/80">
              {s.name} — {s.mode === "quote" ? "custom quote" : `${money(s.payout)} ${MODE_LABEL[s.mode].toLowerCase()}`}
            </p>
          ))}
        </Card>
      )}
      <Card>
        <RatesEditor
          value={rates}
          onChange={setRates}
          standardPackages={data.category.standardPackages}
          markupPct={data.category.markupPct}
          categoryName={data.category.name}
        />
      </Card>
    </Wrap>
  );
}

/* ═══ Availability ════════════════════════════════════════════════════ */

export function VendorAvailabilityPage() {
  const { data, error, setData } = useVendorMe();
  const [days, setDays] = useState<number[] | null>(null);
  const [blocked, setBlocked] = useState<string[]>([]);
  const [lead, setLead] = useState(2);
  const [newDate, setNewDate] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data && !days) {
      setDays(data.vendor.availableDays);
      setBlocked(data.vendor.blockedDates || []);
      setLead(data.vendor.leadTimeDays ?? 2);
    }
  }, [data, days]);

  if (error) return <Wrap><p className="text-rose-300">{error}</p></Wrap>;
  if (!data || !days) return <Spinner />;

  const save = async () => {
    setBusy(true);
    try {
      const { data: res } = await api.patch("/vendors/portal/availability", { availableDays: days, blockedDates: blocked, leadTimeDays: lead });
      toast.success(res.message);
      setData({ ...data, vendor: res.vendor });
    } catch (err) {
      toast.error(apiError(err, "Couldn't save"));
    } finally {
      setBusy(false);
    }
  };
  const today = new Date().toLocaleDateString("en-CA");

  return (
    <Wrap>
      <PortalHeader eyebrow={EYEBROW} title="Availability" subtitle="Customers only see you on days you work and dates you haven't blocked. Confirmed gigs block the day automatically." action={<SaveBtn busy={busy} onClick={save} />} />
      <Card className="space-y-4">
        <p className={labelCls}>Days you work</p>
        <div className="flex flex-wrap gap-2">
          {DAYS.map((d, i) => {
            const on = days.includes(i);
            return (
              <button
                key={d}
                type="button"
                onClick={() => setDays(on ? days.filter((x) => x !== i) : [...days, i])}
                className={cn("w-14 py-2 rounded-xl text-xs font-bold border", on ? "bg-[#C8A96A] text-[#0d1612] border-[#C8A96A]" : "border-white/15 text-white/50")}
              >
                {d}
              </button>
            );
          })}
        </div>
        <div className="max-w-xs">
          <label className={labelCls}>Minimum notice (days)</label>
          <input type="number" min={0} max={90} className={inputCls} value={lead} onChange={(e) => setLead(Number(e.target.value) || 0)} />
        </div>
      </Card>
      <Card className="space-y-4">
        <p className={labelCls}>Blocked dates</p>
        <div className="flex gap-2 max-w-sm">
          <input type="date" min={today} className={inputCls} value={newDate} onChange={(e) => setNewDate(e.target.value)} />
          <button
            type="button"
            onClick={() => {
              if (newDate && !blocked.includes(newDate)) setBlocked([...blocked, newDate].sort());
              setNewDate("");
            }}
            className="rounded-xl border border-[#C8A96A]/50 px-4 text-sm text-[#C8A96A] font-bold"
          >
            Block
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {blocked.filter((d) => d >= today).map((d) => (
            <span key={d} className="flex items-center gap-1.5 rounded-full bg-white/[0.06] border border-white/10 px-3 py-1 text-xs text-white/80">
              {dateLabel(d)}
              <button type="button" aria-label="Unblock" onClick={() => setBlocked(blocked.filter((x) => x !== d))}>
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          {!blocked.filter((d) => d >= today).length && <p className="text-xs text-white/40">No blocked dates.</p>}
        </div>
      </Card>
    </Wrap>
  );
}

/* ═══ Requests ════════════════════════════════════════════════════════ */

interface VBooking {
  _id: string;
  bookingNumber: string;
  status: VendorBookingStatus;
  categoryName: string;
  optionName: string;
  needsQuote: boolean;
  date: string;
  startTime?: string;
  endTime?: string;
  hours: number;
  guests: number;
  occasion?: string;
  notes?: string;
  venueName?: string;
  eventAddress?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  vendorPayout: number;
  respondByAt?: string;
  vendorMessage?: string;
  declineReason?: string;
  payout?: { status: "pending" | "paid"; paidAt?: string };
}

const BookingFacts = ({ b }: { b: VBooking }) => (
  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-white/60">
    <span className="flex items-center gap-1.5">
      <CalendarDays className="w-3.5 h-3.5 text-[#C8A96A]" /> {dateLabel(b.date)}
    </span>
    {b.startTime && (
      <span className="flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5 text-[#C8A96A]" /> {time12(b.startTime)}
        {b.endTime ? ` – ${time12(b.endTime)}` : ""} ({b.hours}h)
      </span>
    )}
    <span className="flex items-center gap-1.5">
      <Users className="w-3.5 h-3.5 text-[#C8A96A]" /> {b.guests} guests
    </span>
    {b.venueName && <span>📍 {b.venueName}</span>}
  </div>
);

export function VendorRequestsPage() {
  const [tab, setTab] = useState<"requested" | "answered">("requested");
  const [data, setData] = useState<{ tab: string; requests: VBooking[]; waiting: number } | null>(null);
  const [acting, setActing] = useState<{ b: VBooking; mode: "accept" | "decline" } | null>(null);
  const [message, setMessage] = useState("");
  const [quote, setQuote] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (t: string) => {
    try {
      const { data } = await api.get("/vendors/portal/requests", { params: { status: t } });
      setData({ tab: t, requests: data.requests || [], waiting: data.waiting || 0 });
    } catch (err) {
      toast.error(apiError(err, "Couldn't load requests"));
      setData({ tab: t, requests: [], waiting: 0 });
    }
  }, []);
  useEffect(() => {
    void load(tab);
  }, [tab, load]);

  const respond = async () => {
    if (!acting) return;
    setBusy(true);
    try {
      const { b, mode } = acting;
      const { data: res } =
        mode === "accept"
          ? await api.post(`/vendors/portal/requests/${b._id}/accept`, { message, quotePayout: b.needsQuote ? Number(quote) : undefined })
          : await api.post(`/vendors/portal/requests/${b._id}/decline`, { reason: message });
      toast.success(res.message);
      setActing(null);
      setMessage("");
      setQuote("");
      void load(tab);
    } catch (err) {
      toast.error(apiError(err, "Couldn't send your answer"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Wrap>
      <PortalHeader eyebrow={EYEBROW} title="Booking Requests" subtitle="Accept to send the customer a payment link, or decline so they can pick someone else. Please answer within 24 hours." />
      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { value: "requested", label: "Waiting", count: data?.waiting },
          { value: "answered", label: "Answered" }
        ]}
      />
      {!data || data.tab !== tab ? (
        <Spinner />
      ) : !data.requests.length ? (
        <Card className="text-center py-14">
          <Inbox className="w-8 h-8 text-white/25 mx-auto" />
          <p className="mt-3 text-sm text-white/50">{tab === "requested" ? "No requests waiting." : "Nothing answered yet."}</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {data.requests.map((b) => (
            <Card key={b._id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-white/40">{b.bookingNumber}</p>
                  <p className="font-headline text-xl text-white">
                    {b.customerName} · {b.optionName}
                  </p>
                </div>
                <div className="text-right">
                  <span className={cn("rounded-full px-3 py-1 text-[11px] font-bold", BOOKING_STATUS[b.status].cls)}>{BOOKING_STATUS[b.status].label}</span>
                  {!b.needsQuote || b.status !== "requested" ? (
                    <p className="mt-2 text-[#E3C281] font-semibold">You earn {money(b.vendorPayout)}</p>
                  ) : (
                    <p className="mt-2 text-sky-300 text-sm">Quote requested</p>
                  )}
                </div>
              </div>
              <BookingFacts b={b} />
              {b.occasion && <p className="text-sm text-white/70">Occasion: {b.occasion}</p>}
              {b.notes && <p className="text-sm text-white/70 whitespace-pre-line">“{b.notes}”</p>}
              {b.declineReason && <p className="text-xs text-rose-300">Declined: {b.declineReason}</p>}
              {b.status === "requested" && (
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActing({ b, mode: "accept" })}
                    className="flex items-center gap-1.5 rounded-full bg-emerald-500/90 hover:bg-emerald-500 text-white px-5 py-2 text-sm font-bold"
                  >
                    <Check className="w-4 h-4" /> {b.needsQuote ? "Send quote" : "Accept"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActing({ b, mode: "decline" })}
                    className="flex items-center gap-1.5 rounded-full border border-white/15 text-white/70 hover:text-white px-5 py-2 text-sm font-bold"
                  >
                    <X className="w-4 h-4" /> Decline
                  </button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {acting && (
        <div className="fixed inset-0 z-[90] bg-black/75 flex items-center justify-center p-4" onClick={() => !busy && setActing(null)}>
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0d1612] p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-headline text-2xl text-white">{acting.mode === "accept" ? (acting.b.needsQuote ? "Send your quote" : "Accept this booking?") : "Decline request"}</h3>
            <BookingFacts b={acting.b} />
            {acting.mode === "accept" && acting.b.needsQuote && (
              <div>
                <label className={labelCls}>Your price (what you earn)</label>
                <input type="number" min={1} className={inputCls} value={quote} onChange={(e) => setQuote(e.target.value)} />
                <p className="text-[11px] text-white/40 mt-1">Tropica&apos;s service fee is added on top for the customer.</p>
              </div>
            )}
            <div>
              <label className={labelCls}>{acting.mode === "accept" ? "Message to the customer (optional)" : "Reason"}</label>
              <textarea rows={3} className={inputCls} value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setActing(null)} disabled={busy} className="px-4 py-2 text-sm text-white/60">
                Cancel
              </button>
              <SaveBtn busy={busy} onClick={respond} label={acting.mode === "accept" ? "Confirm" : "Decline"} />
            </div>
          </div>
        </div>
      )}
    </Wrap>
  );
}

/* ═══ Bookings ════════════════════════════════════════════════════════ */

export function VendorBookingsPage() {
  const [when, setWhen] = useState<"upcoming" | "past">("upcoming");
  const [rows, setRows] = useState<{ when: string; list: VBooking[] } | null>(null);
  useEffect(() => {
    let cancelled = false;
    api
      .get("/vendors/portal/bookings", { params: { when } })
      .then(({ data }) => !cancelled && setRows({ when, list: data.bookings || [] }))
      .catch(() => !cancelled && setRows({ when, list: [] }));
    return () => {
      cancelled = true;
    };
  }, [when]);

  return (
    <Wrap>
      <PortalHeader eyebrow={EYEBROW} title="My Bookings" subtitle="Customer contact details appear once the customer has paid." />
      <Tabs
        value={when}
        onChange={setWhen}
        options={[
          { value: "upcoming", label: "Upcoming" },
          { value: "past", label: "Past" }
        ]}
      />
      {!rows || rows.when !== when ? (
        <Spinner />
      ) : !rows.list.length ? (
        <Card className="text-center py-14 text-sm text-white/50">No bookings yet.</Card>
      ) : (
        <div className="space-y-4">
          {rows.list.map((b) => (
            <Card key={b._id} className="space-y-2">
              <div className="flex flex-wrap justify-between gap-3">
                <p className="font-headline text-xl text-white">
                  {b.customerName} · {b.optionName}
                </p>
                <span className={cn("rounded-full px-3 py-1 text-[11px] font-bold h-fit", BOOKING_STATUS[b.status].cls)}>{BOOKING_STATUS[b.status].label}</span>
              </div>
              <BookingFacts b={b} />
              {(b.customerPhone || b.customerEmail) && (
                <p className="text-sm text-white/70">
                  📞 {b.customerPhone} · ✉️ {b.customerEmail}
                </p>
              )}
              {b.eventAddress && <p className="text-sm text-white/70">Address: {b.eventAddress}</p>}
              {b.notes && <p className="text-sm text-white/60">“{b.notes}”</p>}
              <p className="text-sm">
                <span className="text-[#E3C281] font-semibold">Payout {money(b.vendorPayout)}</span>{" "}
                <span className="text-white/45">· {b.payout?.status === "paid" ? "paid" : "paid by Tropica after the event"}</span>
              </p>
            </Card>
          ))}
        </div>
      )}
    </Wrap>
  );
}
