"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProfileField, fieldValueText } from "./types";

export const inputCls =
  "w-full rounded-xl bg-black/55 border border-[#C8A96A]/30 px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 transition-all focus:border-[#E0C68E] focus:shadow-[0_0_0_3px_rgba(200,169,106,0.15)]";
export const labelCls = "block text-[11px] font-bold uppercase tracking-[0.18em] text-[#E0C68E]/80 mb-1.5";

/** Gold/dark dropdown used instead of a native <select> (which renders as an off-theme OS list). */
export function GoldSelect({
  value,
  options,
  onChange,
  placeholder = "Choose…"
}: {
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const current = options.find((o) => o.value === value);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(inputCls, "flex items-center justify-between gap-2 text-left cursor-pointer", open && "border-[#E0C68E]")}
      >
        <span className={cn("truncate", !current && "text-white/30")}>{current?.label || placeholder}</span>
        <ChevronDown className={cn("w-4 h-4 shrink-0 text-[#E0C68E] transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute z-30 mt-1.5 w-full max-h-64 overflow-y-auto rounded-xl border border-[#C8A96A]/40 bg-[#120d07]/95 backdrop-blur-xl p-1 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.9),0_0_30px_-12px_rgba(224,184,110,0.5)]"
        >
          {options.map((o) => {
            const on = o.value === value;
            return (
              <li key={o.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={on}
                  onClick={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm text-left cursor-pointer transition-colors",
                    on ? "bg-[#C8A96A]/15 text-[#F1D9A0]" : "text-white/75 hover:bg-white/[0.06] hover:text-white"
                  )}
                >
                  {o.label}
                  {on && <Check className="w-3.5 h-3.5" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** Renders a category's own profile questions (chef cuisines, DJ genres, …) as form inputs. */
export function DynamicFieldsForm({
  fields,
  value,
  onChange
}: {
  fields: ProfileField[];
  value: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  const set = (key: string, v: unknown) => onChange({ ...value, [key]: v });

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {fields.map((f) => {
        const wide = f.type === "textarea" || f.type === "multiselect";
        return (
          <div key={f.key} className={cn(wide && "sm:col-span-2")}>
            <label className={labelCls}>
              {f.label}
              {f.required && <span className="text-rose-300"> *</span>}
            </label>
            {f.type === "textarea" && (
              <textarea
                rows={3}
                className={inputCls}
                placeholder={f.placeholder}
                value={(value[f.key] as string) || ""}
                onChange={(e) => set(f.key, e.target.value)}
              />
            )}
            {f.type === "text" && (
              <input className={inputCls} placeholder={f.placeholder} value={(value[f.key] as string) || ""} onChange={(e) => set(f.key, e.target.value)} />
            )}
            {f.type === "number" && (
              <input
                type="number"
                min={0}
                className={inputCls}
                placeholder={f.placeholder}
                value={value[f.key] == null ? "" : String(value[f.key])}
                onChange={(e) => set(f.key, e.target.value === "" ? undefined : Number(e.target.value))}
              />
            )}
            {f.type === "select" && (
              <GoldSelect value={(value[f.key] as string) || ""} options={(f.options || []).map((o) => ({ value: o, label: o }))} onChange={(v) => set(f.key, v)} />
            )}
            {f.type === "boolean" && (
              <div className="flex gap-2">
                {[true, false].map((b) => (
                  <button
                    key={String(b)}
                    type="button"
                    onClick={() => set(f.key, b)}
                    className={cn(
                      "px-4 py-2 rounded-full text-xs font-bold border transition-colors",
                      value[f.key] === b ? "border-[#E0C68E] bg-[#C8A96A]/15 text-[#F1D9A0] shadow-[0_0_14px_-4px_rgba(224,184,110,0.6)]" : "border-[#C8A96A]/20 bg-black/40 text-white/60 hover:text-white"
                    )}
                  >
                    {b ? "Yes" : "No"}
                  </button>
                ))}
              </div>
            )}
            {f.type === "multiselect" && (
              <div className="flex flex-wrap gap-2">
                {(f.options || []).map((o) => {
                  const arr = Array.isArray(value[f.key]) ? (value[f.key] as string[]) : [];
                  const on = arr.includes(o);
                  return (
                    <button
                      key={o}
                      type="button"
                      onClick={() => set(f.key, on ? arr.filter((x) => x !== o) : [...arr, o])}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-xs border transition-colors flex items-center gap-1",
                        on ? "bg-[#C8A96A]/15 border-[#E0C68E] text-[#F1D9A0]" : "border-[#C8A96A]/20 bg-black/40 text-white/60 hover:text-white"
                      )}
                    >
                      {on && <Check className="w-3 h-3" />}
                      {o}
                    </button>
                  );
                })}
              </div>
            )}
            {f.help && <p className="text-[11px] text-white/40 mt-1">{f.help}</p>}
          </div>
        );
      })}
    </div>
  );
}

/** Read-only list of answers (vendor profile page, admin review). */
export function DynamicFieldsView({ fields, details }: { fields: Array<{ key: string; label: string; type: string }>; details: Record<string, unknown> }) {
  const rows = fields.filter((f) => {
    const v = details?.[f.key];
    return v != null && v !== "" && !(Array.isArray(v) && !v.length);
  });
  if (!rows.length) return <p className="text-sm text-white/40">No details yet.</p>;
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      {rows.map((f) => {
        const v = details[f.key];
        return (
          <div key={f.key} className={cn((f.type === "textarea" || f.type === "multiselect") && "sm:col-span-2")}>
            <dt className="text-[11px] uppercase tracking-[0.15em] font-bold text-[#C8A96A]/70">{f.label}</dt>
            <dd className="mt-1 text-sm text-white/85 whitespace-pre-line">
              {Array.isArray(v) ? (
                <span className="flex flex-wrap gap-1.5">
                  {v.map((x) => (
                    <span key={String(x)} className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-xs">
                      {String(x)}
                    </span>
                  ))}
                </span>
              ) : (
                fieldValueText(v)
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
