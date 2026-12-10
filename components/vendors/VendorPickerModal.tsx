"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Check, Columns3, Loader2, MapPin, Star, X } from "lucide-react";
import api from "@/lib/axios";
import { cn } from "@/lib/utils";
import { DynamicFieldsView } from "./DynamicFields";
import { CategoryIcon } from "./VendorJoinPage";
import { PriceOption, PublicVendor, VendorSelection, fieldValueText, money } from "./types";

export interface PickerEvent {
  date: string | null;
  guests: number;
  hours: number;
}

export interface HouseOption {
  title: string;
  subtitle: string;
  priceLabel: string;
  selected: boolean;
  /** Opens the existing in-house add-on screen (e.g. Tropica's own DJ). */
  onChoose: () => void;
}

export const Stars = ({ avg, count }: { avg: number; count: number }) =>
  count > 0 ? (
    <span className="flex items-center gap-1 text-xs text-[#E3C281]">
      <Star className="w-3.5 h-3.5 fill-[#E3C281]" /> {avg.toFixed(1)} <span className="text-white/40">({count})</span>
    </span>
  ) : (
    <span className="text-[11px] text-white/40">New on Tropica</span>
  );

/**
 * Add-on popup: the vendors of one category who are free on the event date and fit the guest count,
 * with this event's final price. Customers can open a profile, compare up to 3, and pick a package.
 */
export function VendorPickerModal({
  categorySlug,
  categoryName,
  icon,
  event,
  selected,
  onSelect,
  onClose,
  house
}: {
  categorySlug: string;
  categoryName: string;
  icon: string;
  event: PickerEvent;
  selected?: VendorSelection | null;
  onSelect: (sel: VendorSelection | null) => void;
  onClose: () => void;
  house?: HouseOption;
}) {
  const [vendors, setVendors] = useState<PublicVendor[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<PublicVendor | null>(null);
  const [compare, setCompare] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [sort, setSort] = useState<"price" | "rating">("price");
  const [filter, setFilter] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .get("/vendors", { params: { category: categorySlug, date: event.date || undefined, guests: event.guests, hours: event.hours } })
      .then(({ data }) => !cancelled && setVendors(data.vendors || []))
      .catch(() => !cancelled && setError("Couldn't load vendors. Please try again."));
    return () => {
      cancelled = true;
    };
  }, [categorySlug, event.date, event.guests, event.hours]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const cheapest = (v: PublicVendor) => {
    const priced = v.options.filter((o) => !o.needsQuote);
    return priced.length ? Math.min(...priced.map((o) => o.customerPrice)) : null;
  };

  // Specialty filter chips come from the first card field (cuisines, genres, styles…)
  const chips = useMemo(() => {
    const s = new Set<string>();
    (vendors || []).forEach((v) => {
      const f = v.cardFields[0];
      if (f && Array.isArray(f.value)) (f.value as string[]).forEach((x) => s.add(x));
    });
    return [...s].slice(0, 14);
  }, [vendors]);

  const list = useMemo(() => {
    let l = [...(vendors || [])];
    if (filter) l = l.filter((v) => v.cardFields.some((f) => Array.isArray(f.value) && (f.value as string[]).includes(filter)));
    l.sort((a, b) => (sort === "rating" ? b.ratingAvg - a.ratingAvg : (cheapest(a) ?? 1e9) - (cheapest(b) ?? 1e9)));
    return l;
  }, [vendors, sort, filter]);

  const choose = (v: PublicVendor, o: PriceOption) => {
    // Tapping the package that's already selected unselects it (the popup stays open to pick something else)
    if (selected?.vendorId === v._id && selected.optionKey === o.key) {
      onSelect(null);
      return;
    }
    onSelect({
      vendorId: v._id,
      vendorName: v.businessName,
      vendorPhoto: v.photoUrl,
      categorySlug,
      categoryName,
      optionKey: o.key,
      optionName: o.name,
      customerPrice: o.customerPrice,
      needsQuote: o.needsQuote
    });
    onClose();
  };

  const compared = (vendors || []).filter((v) => compare.includes(v._id));

  // Rendered into <body>: inside the booking step (its own stacking layer) the site menu covered it and the page clipped it
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-6" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className="w-full sm:max-w-3xl max-h-[92dvh] sm:max-h-[88dvh] flex flex-col bg-[#0d1612] border border-[#C8A96A]/25 rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 p-5 border-b border-white/10">
          {open || showCompare ? (
            <button type="button" aria-label="Back" onClick={() => (open ? setOpen(null) : setShowCompare(false))} className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/70">
              <ArrowLeft className="w-4 h-4" />
            </button>
          ) : (
            <span className="w-10 h-10 rounded-xl bg-[#C8A96A]/20 border border-[#C8A96A]/40 flex items-center justify-center">
              <CategoryIcon icon={icon} className="w-5 h-5 text-[#C8A96A]" />
            </span>
          )}
          <div className="flex-1 min-w-0">
            <h2 className="font-headline text-xl sm:text-2xl text-white truncate">{open ? open.businessName : showCompare ? "Compare" : `Choose your ${categoryName}`}</h2>
            <p className="text-xs text-white/50">
              {event.date ? `Available ${new Date(`${event.date}T12:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} · ` : ""}
              {event.guests} guests · prices for your event
            </p>
          </div>
          {!open && (
            <button type="button" aria-label="Close" onClick={onClose} className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/70">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 pb-8 space-y-4">
          {open ? (
            <VendorQuickProfile v={open} selectedKey={selected?.vendorId === open._id ? selected.optionKey : undefined} onChoose={(o) => choose(open, o)} />
          ) : showCompare ? (
            <CompareTable vendors={compared} onChoose={choose} />
          ) : (
            <>
              {house && (
                <button
                  type="button"
                  onClick={() => {
                    house.onChoose();
                    onClose();
                  }}
                  className={cn(
                    "w-full text-left rounded-2xl border p-4 flex items-center gap-4 transition-colors",
                    house.selected ? "border-[#C8A96A] bg-[#C8A96A]/10" : "border-white/10 hover:border-[#C8A96A]/40 bg-white/[0.02]"
                  )}
                >
                  <span className="w-14 h-14 rounded-full bg-[#C8A96A] text-[#0d1612] flex items-center justify-center font-headline text-xl shrink-0">T</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold">{house.title}</p>
                    <p className="text-xs text-white/50">{house.subtitle}</p>
                  </div>
                  <span className="font-headline text-lg text-[#E3C281]">{house.priceLabel}</span>
                  {house.selected && <Check className="w-5 h-5 text-[#C8A96A]" />}
                </button>
              )}

              {vendors && vendors.length > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex rounded-full border border-[#C8A96A]/30 bg-black/40 p-0.5">
                    {(["price", "rating"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setSort(k)}
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-bold transition-colors",
                          sort === k ? "bg-[#C8A96A] text-[#1a1208]" : "text-white/55 hover:text-white"
                        )}
                      >
                        {k === "price" ? "Lowest price" : "Top rated"}
                      </button>
                    ))}
                  </div>
                  {chips.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setFilter(filter === c ? "" : c)}
                      className={cn("px-3 py-1 rounded-full text-xs border", filter === c ? "bg-[#C8A96A] text-[#0d1612] border-[#C8A96A]" : "border-white/15 text-white/60")}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}

              {error && <p className="text-sm text-rose-300">{error}</p>}
              {!vendors && !error && (
                <div className="py-14 flex justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-[#C8A96A]" />
                </div>
              )}
              {vendors && !list.length && (
                <p className="text-sm text-white/50 text-center py-10">
                  No {categoryName.toLowerCase()}s are available for this date and party size yet{house ? " — Tropica's own option above is always available" : ""}.
                </p>
              )}

              {list.map((v) => {
                const isSel = selected?.vendorId === v._id;
                const price = cheapest(v);
                return (
                  <div key={v._id} className={cn("rounded-2xl border p-4 transition-colors", isSel ? "border-[#C8A96A] bg-[#C8A96A]/10" : "border-white/10 bg-white/[0.02]")}>
                    <div className="flex gap-4">
                      {v.photoUrl ? (
                        <img src={v.photoUrl} alt="" className="w-16 h-16 rounded-full object-cover border border-white/10 shrink-0" />
                      ) : (
                        <span className="w-16 h-16 rounded-full bg-[#C8A96A]/15 text-[#C8A96A] flex items-center justify-center font-headline text-2xl shrink-0">{v.businessName.charAt(0)}</span>
                      )}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-white font-semibold leading-tight">{v.businessName}</p>
                          <span className="font-headline text-lg text-[#E3C281] whitespace-nowrap">{price != null ? money(price) : "Quote"}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3">
                          <Stars avg={v.ratingAvg} count={v.ratingCount} />
                          {v.baseCity && (
                            <span className="text-[11px] text-white/40 flex items-center gap-0.5">
                              <MapPin className="w-3 h-3" /> {v.baseCity}
                            </span>
                          )}
                          {v.yearsExperience ? <span className="text-[11px] text-white/40">{v.yearsExperience} yrs exp.</span> : null}
                        </div>
                        {v.cardFields.slice(0, 2).map((f) => (
                          <p key={f.key} className="text-xs text-white/60 line-clamp-1">
                            <span className="text-white/40">{f.label}:</span> {fieldValueText(f.value)}
                          </p>
                        ))}
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {v.options.slice(0, 3).map((o) => (
                        <button
                          key={o.key}
                          type="button"
                          onClick={() => choose(v, o)}
                          className={cn(
                            "rounded-xl border-2 px-3 py-2 text-left text-xs transition-colors",
                            isSel && selected?.optionKey === o.key
                              ? "border-[#C8A96A] bg-[#C8A96A] text-[#0d1612]"
                              : "border-[#C8A96A]/50 bg-[#C8A96A]/10 text-white hover:border-[#C8A96A] hover:bg-[#C8A96A]/20"
                          )}
                        >
                          <span className="font-semibold block">{o.name}</span>
                          <span className={cn("font-semibold", isSel && selected?.optionKey === o.key ? "text-[#0d1612]/80" : "text-[#E3C281]")}>
                            {o.needsQuote ? "Request a quote" : `${money(o.customerPrice)} · ${o.basis}`}
                          </span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setOpen(v)}
                        className="ml-auto rounded-full border border-[#C8A96A]/60 bg-[#C8A96A]/10 px-4 py-2 text-xs font-bold text-[#E3C281] hover:bg-[#C8A96A] hover:text-[#0d1612] transition-colors"
                      >
                        View profile
                      </button>
                      <label className="flex items-center gap-1 text-[11px] text-white/50">
                        <input
                          type="checkbox"
                          className="accent-[#C8A96A]"
                          checked={compare.includes(v._id)}
                          disabled={!compare.includes(v._id) && compare.length >= 3}
                          onChange={(e) => setCompare(e.target.checked ? [...compare, v._id] : compare.filter((x) => x !== v._id))}
                        />
                        Compare
                      </label>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {!open && !showCompare && (
          <div className="p-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-white/45 max-w-sm">Independent vendors confirm within 24h. You only pay for a vendor once they accept.</p>
            <div className="flex gap-2">
              {compare.length >= 2 && (
                <button type="button" onClick={() => setShowCompare(true)} className="flex items-center gap-1.5 rounded-full border border-[#C8A96A]/50 text-[#C8A96A] px-4 py-2 text-xs font-bold">
                  <Columns3 className="w-4 h-4" /> Compare {compare.length}
                </button>
              )}
              {selected && (
                <button
                  type="button"
                  onClick={() => {
                    onSelect(null);
                    onClose();
                  }}
                  className="rounded-full border border-white/15 text-white/60 px-4 py-2 text-xs font-bold"
                >
                  Remove selection
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

/** Profile inside the popup (and reused on the public profile page). */
export function VendorQuickProfile({ v, selectedKey, onChoose }: { v: PublicVendor; selectedKey?: string; onChoose?: (o: PriceOption) => void }) {
  const [img, setImg] = useState<string | null>(null);
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        {v.photoUrl && <img src={v.photoUrl} alt="" className="w-20 h-20 rounded-full object-cover border border-white/10" />}
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#C8A96A]">{v.category.name}</p>
          <Stars avg={v.ratingAvg} count={v.ratingCount} />
          <p className="text-xs text-white/50 mt-1">
            {[v.baseCity, v.yearsExperience ? `${v.yearsExperience} years experience` : "", v.serviceArea].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>
      {v.bio && <p className="text-sm text-white/80 whitespace-pre-line">{v.bio}</p>}
      {!!v.photos.length && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {v.photos.map((p) => (
            <button key={p} type="button" onClick={() => setImg(p)}>
              <img src={p} alt="" className="aspect-square object-cover rounded-lg border border-white/10" />
            </button>
          ))}
        </div>
      )}
      <DynamicFieldsView fields={v.fields} details={v.details} />
      {!!v.videoLinks.length && (
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.15em] font-bold text-[#C8A96A]/70">Videos</p>
          {v.videoLinks.map((u) => (
            <a key={u} href={u} target="_blank" rel="noreferrer" className="block text-sm text-[#C8A96A] underline break-all">
              {u}
            </a>
          ))}
        </div>
      )}
      {onChoose && (
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.15em] font-bold text-[#E3C281]">Packages for your event</p>
          {!v.options.length && <p className="text-sm text-white/60">No package fits this party size.</p>}
          {v.options.map((o) => {
            const isSel = selectedKey === o.key;
            return (
              <button
                key={o.key}
                type="button"
                onClick={() => onChoose(o)}
                className={cn(
                  "w-full text-left rounded-2xl border-2 p-4 transition-colors",
                  isSel
                    ? "border-[#C8A96A] bg-[#C8A96A]/20"
                    : "border-[#C8A96A]/50 bg-gradient-to-br from-[#C8A96A]/15 to-[#C8A96A]/5 hover:border-[#C8A96A]"
                )}
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="text-white font-bold text-base block">{o.name}</span>
                    {o.description && <span className="text-sm text-white/80 block mt-0.5">{o.description}</span>}
                    <span className="inline-block mt-2 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white/85">{o.basis}</span>
                  </span>
                  <span className="font-headline text-2xl text-[#E3C281] whitespace-nowrap">{o.needsQuote ? "Quote" : money(o.customerPrice)}</span>
                </span>
                <span
                  className={cn(
                    "mt-3 flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold uppercase tracking-widest",
                    isSel ? "bg-white/10 text-[#E3C281] border border-[#C8A96A]" : "bg-[#C8A96A] text-[#0d1612]"
                  )}
                >
                  {isSel ? (
                    <>
                      <Check className="w-4 h-4" /> Selected
                    </>
                  ) : o.needsQuote ? (
                    "Request a quote"
                  ) : (
                    `Select this package · ${money(o.customerPrice)}`
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
      {img && (
        <div className="fixed inset-0 z-[210] bg-black/90 flex items-center justify-center p-4" onClick={() => setImg(null)}>
          <img src={img} alt="" className="max-h-full max-w-full rounded-xl" />
        </div>
      )}
    </div>
  );
}

function CompareTable({ vendors, onChoose }: { vendors: PublicVendor[]; onChoose: (v: PublicVendor, o: PriceOption) => void }) {
  const keys = [...new Map(vendors.flatMap((v) => v.cardFields.map((f) => [f.key, f.label] as const))).entries()];
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-white/80">
        <thead>
          <tr>
            <th />
            {vendors.map((v) => (
              <th key={v._id} className="p-2 text-left align-bottom min-w-[150px]">
                {v.photoUrl && <img src={v.photoUrl} alt="" className="w-12 h-12 rounded-full object-cover mb-1" />}
                <span className="text-white">{v.businessName}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-white/5">
            <td className="p-2 text-xs text-white/40">Rating</td>
            {vendors.map((v) => (
              <td key={v._id} className="p-2">
                <Stars avg={v.ratingAvg} count={v.ratingCount} />
              </td>
            ))}
          </tr>
          <tr className="border-t border-white/5">
            <td className="p-2 text-xs text-white/40">Experience</td>
            {vendors.map((v) => (
              <td key={v._id} className="p-2">
                {v.yearsExperience ? `${v.yearsExperience} yrs` : "—"}
              </td>
            ))}
          </tr>
          {keys.map(([k, label]) => (
            <tr key={k} className="border-t border-white/5">
              <td className="p-2 text-xs text-white/40">{label}</td>
              {vendors.map((v) => (
                <td key={v._id} className="p-2 text-xs">
                  {fieldValueText(v.details[k]) || "—"}
                </td>
              ))}
            </tr>
          ))}
          <tr className="border-t border-white/5">
            <td className="p-2 text-xs text-white/40">Packages</td>
            {vendors.map((v) => (
              <td key={v._id} className="p-2 space-y-1.5 align-top">
                {v.options.map((o) => (
                  <button key={o.key} type="button" onClick={() => onChoose(v, o)} className="block w-full text-left rounded-lg border border-white/15 hover:border-[#C8A96A] px-2 py-1.5 text-xs">
                    {o.name}
                    <span className="block text-[#E3C281]">{o.needsQuote ? "Quote" : money(o.customerPrice)}</span>
                  </button>
                ))}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
