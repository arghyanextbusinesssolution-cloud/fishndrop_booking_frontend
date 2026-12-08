"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { VendorPickerModal } from "./VendorPickerModal";
import { CategoryIcon } from "./VendorJoinPage";
import type { VendorSelection } from "./types";

const CATS = [
  { slug: "dj", name: "DJ", title: "DJ & MC", icon: "music" },
  { slug: "chef", name: "Private Chef", title: "Private Chef", icon: "chef" },
  { slug: "photographer", name: "Photographer", title: "Photographer", icon: "camera" },
  { slug: "videographer", name: "Videographer", title: "Videographer", icon: "video" }
];

/** Optional step for partner-venue bookings: add independent event vendors (popup per category). */
export function StepEventServices({
  date,
  guests,
  hours,
  initial = [],
  onNext
}: {
  date: string | null;
  guests: number;
  hours: number;
  initial?: VendorSelection[];
  onNext: (d: { vendorSelections: VendorSelection[] }) => void;
}) {
  const [sel, setSel] = useState<Record<string, VendorSelection>>(() => Object.fromEntries(initial.map((v) => [v.categorySlug, v])));
  const [picker, setPicker] = useState<(typeof CATS)[number] | null>(null);
  const count = Object.keys(sel).length;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="text-center space-y-2">
        <h2 className="font-headline italic text-3xl sm:text-4xl text-brand-fg">Event services</h2>
        <p className="text-brand-fg/60 text-sm max-w-md mx-auto">
          Add a DJ, chef, photographer or videographer. They confirm within 24h, and you only pay for them once they accept.
        </p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2">
        {CATS.map((c) => {
          const s = sel[c.slug];
          return (
            <button
              key={c.slug}
              type="button"
              onClick={() => setPicker(c)}
              className={cn(
                "text-left rounded-2xl border p-4 flex items-center gap-3 transition-colors",
                s ? "border-brand bg-brand/10" : "border-white/10 hover:border-brand/50 bg-white/[0.02]"
              )}
            >
              {s?.vendorPhoto ? (
                <img src={s.vendorPhoto} alt="" className="w-11 h-11 rounded-xl object-cover" />
              ) : (
                <span className="w-11 h-11 rounded-xl bg-brand/20 flex items-center justify-center">
                  <CategoryIcon icon={c.icon} className="w-5 h-5 text-brand" />
                </span>
              )}
              <span className="flex-1 min-w-0">
                <span className="block text-brand-fg font-semibold truncate">{s ? s.vendorName : c.title}</span>
                <span className="block text-xs text-brand-fg/50 truncate">{s ? `${s.optionName} · ${s.needsQuote ? "quote" : `$${s.customerPrice}`}` : "Browse available vendors"}</span>
              </span>
              <span className="text-xs text-brand font-bold">{s ? "Change" : "Select →"}</span>
            </button>
          );
        })}
      </div>
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => onNext({ vendorSelections: Object.values(sel) })}
          className="flex items-center gap-2 rounded-full bg-brand text-brand-ink px-8 py-3.5 font-bold text-sm"
        >
          {count ? `Continue with ${count} service${count > 1 ? "s" : ""}` : "Skip — no services"} <ArrowRight className="w-4 h-4" />
        </button>
      </div>
      {picker && (
        <VendorPickerModal
          categorySlug={picker.slug}
          categoryName={picker.name}
          icon={picker.icon}
          event={{ date, guests, hours }}
          selected={sel[picker.slug]}
          onSelect={(v) =>
            setSel((prev) => {
              const next = { ...prev };
              if (v) next[picker.slug] = v;
              else delete next[picker.slug];
              return next;
            })
          }
          onClose={() => setPicker(null)}
        />
      )}
    </div>
  );
}
