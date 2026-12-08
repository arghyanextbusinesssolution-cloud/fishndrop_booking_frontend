"use client";

import { Plus, Trash2, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { GoldSelect, inputCls, labelCls } from "./DynamicFields";
import { MODE_LABEL, StandardPackage, VendorRates, VendorService, emptyService, money, withMarkup } from "./types";

/**
 * Vendor rates: opt into Tropica's standard packages and/or add your own.
 * The vendor enters what THEY earn; the customer price (with Tropica's markup) is shown beside it.
 */
export function RatesEditor({
  value,
  onChange,
  standardPackages,
  markupPct,
  categoryName
}: {
  value: VendorRates;
  onChange: (v: VendorRates) => void;
  standardPackages: StandardPackage[];
  markupPct: number;
  categoryName: string;
}) {
  const setSvc = (i: number, patch: Partial<VendorService>) =>
    onChange({ ...value, services: value.services.map((s, j) => (j === i ? { ...s, ...patch } : s)) });

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2 rounded-2xl border border-[#C8A96A]/25 bg-[#C8A96A]/[0.06] p-4 text-xs text-white/70">
        <Info className="w-4 h-4 text-[#C8A96A] shrink-0 mt-0.5" />
        <p>
          Enter <strong className="text-white">what you want to earn</strong>. Tropica adds its service fee ({markupPct}%) on top, and customers see the
          final price. Every new price or change is checked by the Tropica team before it goes live.
        </p>
      </div>

      {standardPackages.length > 0 && (
        <label
          className={cn(
            "block rounded-2xl border p-4 cursor-pointer transition-colors",
            value.standardOptIn ? "border-[#C8A96A] bg-[#C8A96A]/10" : "border-white/10 bg-white/[0.02] hover:border-white/25"
          )}
        >
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 accent-[#C8A96A]"
              checked={value.standardOptIn}
              onChange={(e) => onChange({ ...value, standardOptIn: e.target.checked })}
            />
            <div className="flex-1 space-y-2">
              <p className="text-sm font-semibold text-white">Offer Tropica&apos;s standard {categoryName} packages</p>
              <p className="text-xs text-white/50">Fixed prices set by Tropica. You get booked more often at these rates.</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {standardPackages.map((p) => (
                  <div key={p._id || p.name} className="rounded-xl bg-black/30 border border-white/10 p-3 text-xs">
                    <p className="font-semibold text-white">{p.name}</p>
                    <p className="text-white/50">
                      {p.minGuests}–{p.maxGuests >= 1000 ? "∞" : p.maxGuests} guests · {p.mode === "hourly" ? "per hour" : `${p.hours}h`}
                    </p>
                    <p className="mt-1 text-[#E3C281]">
                      You earn {money(p.vendorPayout)}
                      {p.mode === "hourly" ? "/hr" : ""} · customer pays {money(p.customerPrice)}
                      {p.mode === "hourly" ? "/hr" : ""}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </label>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-white">Your own packages &amp; rates</p>
          <button
            type="button"
            onClick={() => onChange({ ...value, services: [...value.services, emptyService()] })}
            className="flex items-center gap-1.5 rounded-full border border-[#C8A96A]/50 px-3 py-1.5 text-xs font-bold text-[#C8A96A] hover:bg-[#C8A96A]/10"
          >
            <Plus className="w-3.5 h-3.5" /> Add package
          </button>
        </div>
        {!value.services.length && <p className="text-xs text-white/40">No custom packages yet.</p>}
        {value.services.map((s, i) => {
          const unit = s.mode === "hourly" ? "/hr" : s.mode === "per_guest" ? "/guest" : "";
          return (
            <div key={s._id || i} className="rounded-2xl border border-[#C8A96A]/20 bg-black/30 p-4 space-y-4">
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className={labelCls}>Package name</label>
                  <input className={inputCls} value={s.name} placeholder="e.g. Premium 5-hour set with MC" onChange={(e) => setSvc(i, { name: e.target.value })} />
                </div>
                <button
                  type="button"
                  aria-label="Remove package"
                  onClick={() => onChange({ ...value, services: value.services.filter((_, j) => j !== i) })}
                  className="self-end mb-1 w-9 h-9 rounded-full border border-white/10 text-white/50 hover:text-rose-300 flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div>
                <label className={labelCls}>What&apos;s included</label>
                <textarea rows={2} className={inputCls} value={s.description || ""} onChange={(e) => setSvc(i, { description: e.target.value })} />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className={labelCls}>Pricing</label>
                  <GoldSelect
                    value={s.mode}
                    options={Object.entries(MODE_LABEL).map(([k, l]) => ({ value: k, label: l }))}
                    onChange={(v) => setSvc(i, { mode: v as VendorService["mode"] })}
                  />
                </div>
                {s.mode !== "quote" && (
                  <div>
                    <label className={labelCls}>You earn {unit && `(${unit.slice(1)})`}</label>
                    <input type="number" min={0} className={inputCls} value={s.payout || ""} onChange={(e) => setSvc(i, { payout: Number(e.target.value) || 0 })} />
                  </div>
                )}
                {s.mode === "flat" && (
                  <div>
                    <label className={labelCls}>Hours included</label>
                    <input
                      type="number"
                      min={0}
                      className={inputCls}
                      value={s.includedHours || ""}
                      placeholder="0 = not time-based"
                      onChange={(e) => setSvc(i, { includedHours: Number(e.target.value) || 0 })}
                    />
                  </div>
                )}
                {s.mode === "hourly" && (
                  <div>
                    <label className={labelCls}>Minimum hours</label>
                    <input type="number" min={1} className={inputCls} value={s.minHours || ""} onChange={(e) => setSvc(i, { minHours: Number(e.target.value) || 1 })} />
                  </div>
                )}
                {s.mode === "flat" && s.includedHours > 0 && (
                  <div>
                    <label className={labelCls}>Each extra hour (you earn)</label>
                    <input
                      type="number"
                      min={0}
                      className={inputCls}
                      value={s.extraHourPayout || ""}
                      onChange={(e) => setSvc(i, { extraHourPayout: Number(e.target.value) || 0 })}
                    />
                  </div>
                )}
                <div>
                  <label className={labelCls}>Min guests</label>
                  <input type="number" min={1} className={inputCls} value={s.minGuests} onChange={(e) => setSvc(i, { minGuests: Number(e.target.value) || 1 })} />
                </div>
                <div>
                  <label className={labelCls}>Max guests</label>
                  <input type="number" min={1} className={inputCls} value={s.maxGuests} onChange={(e) => setSvc(i, { maxGuests: Number(e.target.value) || 1 })} />
                </div>
              </div>
              <p className="text-xs text-white/50">
                {s.mode === "quote" ? (
                  "Customers send you their event details and you reply with a price."
                ) : (
                  <>
                    You earn <strong className="text-white">{money(s.payout)}{unit}</strong> → customer sees{" "}
                    <strong className="text-[#E3C281]">{money(withMarkup(s.payout, markupPct))}{unit}</strong>
                  </>
                )}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
