"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import toast from "react-hot-toast";
import { ChevronRight, Loader2, Phone, Plus, Search, Trash2 } from "lucide-react";
import api from "@/lib/axios";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { PortalHeader, Tabs } from "@/components/marketplace/partner/shared";
import { inputCls, labelCls } from "../DynamicFields";
import { StandardPackage, VENDOR_STATUS, VendorCategory, apiError, money } from "../types";

type Tab = "applications" | "rates" | "active" | "rejected" | "pricing";

interface Row {
  _id: string;
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  categoryName?: string;
  status: string;
  photoUrl?: string;
  baseCity?: string;
  hasPendingRates: boolean;
  pendingRatesAt?: string;
  lastCallAt?: string;
  createdAt: string;
}

/** Admin/staff: vendor applications (call → activate), rate approvals, live vendors, category pricing. */
export default function AdminVendorsPage() {
  const base = usePathname().startsWith("/employee") ? "/employee" : "/admin";
  const role = useAuthStore((s) => s.user?.role);
  const isAdmin = role === "admin" || role === "owner";
  const [tab, setTab] = useState<Tab>("applications");
  const [rows, setRows] = useState<{ tab: Tab; list: Row[] } | null>(null);
  const [summary, setSummary] = useState<{ applications: number; rateChanges: number; active: number } | null>(null);
  const [q, setQ] = useState("");

  const load = useCallback(async (t: Tab) => {
    if (t === "pricing") return;
    try {
      const [{ data }, { data: s }] = await Promise.all([api.get("/admin/vendors", { params: { tab: t } }), api.get("/admin/vendors/summary")]);
      setRows({ tab: t, list: data.vendors || [] });
      setSummary(s.summary);
    } catch (err) {
      toast.error(apiError(err, "Couldn't load vendors"));
      setRows({ tab: t, list: [] });
    }
  }, []);
  useEffect(() => {
    void load(tab);
  }, [tab, load]);

  const list = (rows?.list || []).filter((r) => !q || `${r.businessName} ${r.contactName} ${r.phone} ${r.email}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-6 min-h-screen">
      <PortalHeader
        eyebrow="Event Services"
        title="Vendors"
        subtitle="DJs, chefs, photographers and videographers sign up on the website. Call them, then activate their profile. Rate changes need your approval before they go live."
        action={
          <Link href="/vendors/join" target="_blank" className="text-xs text-[#C8A96A] underline">
            Open signup page
          </Link>
        }
      />
      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { value: "applications", label: "Applications", count: summary?.applications },
          { value: "rates", label: "Rate changes", count: summary?.rateChanges },
          { value: "active", label: "Live vendors" },
          { value: "rejected", label: "Rejected" },
          ...(isAdmin ? [{ value: "pricing" as Tab, label: "Categories & Pricing" }] : [])
        ]}
      />

      {tab === "pricing" ? (
        <CategoryPricing />
      ) : (
        <>
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-white/30 absolute left-3 top-3" />
            <input className={cn(inputCls, "pl-9")} placeholder="Search name, phone, email" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          {!rows || rows.tab !== tab ? (
            <div className="py-16 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-[#C8A96A]" />
            </div>
          ) : !list.length ? (
            <div className="rounded-2xl border border-white/10 bg-[#0d1612]/80 py-14 text-center text-sm text-white/50">Nothing here.</div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#0d1612]/80 divide-y divide-white/5">
              {list.map((r) => (
                <Link key={r._id} href={`${base}/vendors/${r._id}`} className="flex items-center gap-4 p-4 hover:bg-white/[0.03]">
                  {r.photoUrl ? (
                    <img src={r.photoUrl} alt="" className="w-12 h-12 rounded-full object-cover border border-white/10" />
                  ) : (
                    <span className="w-12 h-12 rounded-full bg-[#C8A96A]/15 text-[#C8A96A] flex items-center justify-center font-headline text-lg">
                      {r.businessName.charAt(0)}
                    </span>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold truncate">
                      {r.businessName} <span className="text-white/40 font-normal text-sm">· {r.categoryName}</span>
                    </p>
                    <p className="text-xs text-white/50 flex flex-wrap gap-x-3">
                      <span>{r.contactName}</span>
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3" /> {r.phone}
                      </span>
                      <span>{r.baseCity}</span>
                    </p>
                  </div>
                  <div className="text-right text-xs space-y-1">
                    <span className={cn("rounded-full px-2.5 py-0.5 font-bold", VENDOR_STATUS[r.status]?.cls)}>{VENDOR_STATUS[r.status]?.label}</span>
                    <p className="text-white/40">
                      {tab === "rates" && r.pendingRatesAt
                        ? `Rates sent ${new Date(r.pendingRatesAt).toLocaleDateString()}`
                        : tab === "applications"
                        ? r.lastCallAt
                          ? `Called ${new Date(r.lastCallAt).toLocaleDateString()}`
                          : `Applied ${new Date(r.createdAt).toLocaleDateString()} · not called yet`
                        : ""}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/30" />
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ─── Categories & pricing (admin/owner) ─────────────────────────────── */

const emptyPkg = (): StandardPackage => ({
  name: "",
  description: "",
  minGuests: 1,
  maxGuests: 50,
  mode: "flat",
  hours: 5,
  minHours: 1,
  customerPrice: 0,
  vendorPayout: 0,
  extraHourCustomer: 0,
  extraHourVendor: 0
});

function CategoryPricing() {
  const [cats, setCats] = useState<VendorCategory[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [newName, setNewName] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/admin/vendors/categories");
      setCats(data.categories || []);
    } catch (err) {
      toast.error(apiError(err, "Couldn't load categories"));
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const patch = (id: string, p: Partial<VendorCategory>) => setCats((cs) => (cs || []).map((c) => (c._id === id ? { ...c, ...p } : c)));

  const save = async (c: VendorCategory) => {
    setBusy(c._id);
    try {
      const { data } = await api.patch(`/admin/vendors/categories/${c._id}`, {
        tagline: c.tagline,
        active: c.active,
        markupPct: c.markupPct,
        depositPct: c.depositPct,
        responseHours: c.responseHours,
        standardPackages: c.standardPackages
      });
      toast.success(data.message);
      void load();
    } catch (err) {
      toast.error(apiError(err, "Couldn't save"));
    } finally {
      setBusy(null);
    }
  };

  const create = async () => {
    if (!newName.trim()) return;
    try {
      const { data } = await api.post("/admin/vendors/categories", { name: newName });
      toast.success(`${data.message}. Add its profile questions with the developer or in the next update.`);
      setNewName("");
      void load();
    } catch (err) {
      toast.error(apiError(err, "Couldn't create category"));
    }
  };

  if (!cats) {
    return (
      <div className="py-16 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#C8A96A]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-xs text-white/50 max-w-3xl">
        <strong className="text-white">Markup</strong> is added on top of what a vendor earns on their own packages (vendor $100 + 25% → customer $125).{" "}
        <strong className="text-white">Standard packages</strong> have a fixed customer price and vendor payout; vendors choose whether to offer them. Changes
        apply to new requests only — existing bookings keep their price.
      </p>
      {cats.map((c) => (
        <div key={c._id} className="rounded-2xl border border-white/10 bg-[#0d1612]/80 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-headline text-2xl text-white">{c.name}</h3>
              <p className="text-xs text-white/40">{c.activeVendors || 0} live vendors</p>
            </div>
            <label className="flex items-center gap-2 text-xs text-white/70">
              <input type="checkbox" className="accent-[#C8A96A]" checked={c.active !== false} onChange={(e) => patch(c._id, { active: e.target.checked })} />
              Shown to customers
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-4">
              <label className={labelCls}>Tagline</label>
              <input className={inputCls} value={c.tagline || ""} onChange={(e) => patch(c._id, { tagline: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Tropica markup %</label>
              <input type="number" min={0} className={inputCls} value={c.markupPct} onChange={(e) => patch(c._id, { markupPct: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>Deposit % (100 = pay in full)</label>
              <input type="number" min={1} max={100} className={inputCls} value={c.depositPct ?? 100} onChange={(e) => patch(c._id, { depositPct: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>Vendor must answer within (h)</label>
              <input type="number" min={1} className={inputCls} value={c.responseHours ?? 24} onChange={(e) => patch(c._id, { responseHours: Number(e.target.value) })} />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-white">Standard packages</p>
              <button
                type="button"
                onClick={() => patch(c._id, { standardPackages: [...c.standardPackages, emptyPkg()] })}
                className="flex items-center gap-1 text-xs text-[#C8A96A] font-bold"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {!c.standardPackages.length && <p className="text-xs text-white/40">None — vendors only use their own rates.</p>}
            {c.standardPackages.map((p, i) => {
              const setP = (x: Partial<StandardPackage>) => patch(c._id, { standardPackages: c.standardPackages.map((q, j) => (j === i ? { ...q, ...x } : q)) });
              const unit = p.mode === "hourly" ? "/hr" : "";
              const ex = p.mode === "hourly" ? p.hours : 1;
              return (
                <div key={p._id || i} className="rounded-xl border border-white/10 bg-black/20 p-4 space-y-3">
                  <div className="flex gap-3">
                    <input className={inputCls} placeholder="Package name" value={p.name} onChange={(e) => setP({ name: e.target.value })} />
                    <button
                      type="button"
                      aria-label="Remove package"
                      onClick={() => patch(c._id, { standardPackages: c.standardPackages.filter((_, j) => j !== i) })}
                      className="w-10 shrink-0 rounded-xl border border-white/10 text-white/50 hover:text-rose-300 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
                    {(
                      [
                        ["minGuests", "Min guests"],
                        ["maxGuests", "Max guests"],
                        ["hours", p.mode === "hourly" ? "Default hours" : "Hours included"],
                        ["customerPrice", `Customer pays${unit}`],
                        ["vendorPayout", `Vendor gets${unit}`],
                        ...(p.mode === "flat"
                          ? [
                              ["extraHourCustomer", "Extra hour: customer"],
                              ["extraHourVendor", "Extra hour: vendor"]
                            ]
                          : [["minHours", "Minimum hours"]])
                      ] as Array<[keyof StandardPackage, string]>
                    ).map(([k, l]) => (
                      <div key={k}>
                        <label className={labelCls}>{l}</label>
                        <input type="number" min={0} className={inputCls} value={(p[k] as number) ?? 0} onChange={(e) => setP({ [k]: Number(e.target.value) } as Partial<StandardPackage>)} />
                      </div>
                    ))}
                    <div>
                      <label className={labelCls}>Pricing</label>
                      <select className={inputCls} value={p.mode} onChange={(e) => setP({ mode: e.target.value as "flat" | "hourly" })}>
                        <option value="flat">Flat package</option>
                        <option value="hourly">Per hour</option>
                      </select>
                    </div>
                  </div>
                  <p className="text-xs text-white/50">
                    Example ({p.mode === "hourly" ? `${ex}h` : "package"}): customer {money(p.customerPrice * ex)} · vendor {money(p.vendorPayout * ex)} ·{" "}
                    <strong className="text-[#E3C281]">Tropica {money((p.customerPrice - p.vendorPayout) * ex)}</strong>
                  </p>
                </div>
              );
            })}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => save(c)}
              disabled={busy === c._id}
              className="flex items-center gap-2 rounded-full bg-[#C8A96A] text-[#0d1612] px-6 py-2.5 font-bold text-sm disabled:opacity-60"
            >
              {busy === c._id && <Loader2 className="w-4 h-4 animate-spin" />} Save {c.name}
            </button>
          </div>
        </div>
      ))}
      <div className="flex gap-2 max-w-md">
        <input className={inputCls} placeholder="New category, e.g. Bartender" value={newName} onChange={(e) => setNewName(e.target.value)} />
        <button type="button" onClick={create} className="rounded-xl border border-[#C8A96A]/50 px-4 text-sm text-[#C8A96A] font-bold whitespace-nowrap">
          Add category
        </button>
      </div>
    </div>
  );
}
