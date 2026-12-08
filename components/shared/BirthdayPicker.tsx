"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Birthday picker: just the month and the day (no year, no big calendar).
 *
 * The value is still stored as "YYYY-MM-DD" so the backend / GHL keep working. When the year is not
 * known it is saved as BIRTHDAY_NO_YEAR (1904, a leap year so Feb 29 works). If the person already
 * has a full date of birth on file, that real year is kept when they change the month or day.
 */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** Placeholder year meaning "year not given" (mirrors backend/src/utils/dob.utils.ts). */
export const BIRTHDAY_NO_YEAR = 1904;

const pad = (n: number) => String(n).padStart(2, "0");
const parse = (v: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || "");
  return m ? { year: Number(m[1]), month: Number(m[2]) - 1, day: Number(m[3]) } : null;
};
/** Days in a month, using a leap year so Feb 29 is allowed. */
const daysIn = (month: number) => new Date(Date.UTC(2000, month + 1, 0)).getUTCDate();

/** True when the stored birthday has a real year (not the "no year" placeholder). */
export const birthdayHasYear = (v: string) => {
  const p = parse(v);
  return Boolean(p && p.year !== BIRTHDAY_NO_YEAR);
};

/** A usable birthday value (month + day chosen). */
export const isBirthdayValue = (v: string) => {
  const p = parse(v);
  return Boolean(p && p.month >= 0 && p.month < 12 && p.day >= 1 && p.day <= daysIn(p.month));
};

/** "December 14" — the year is never shown. */
export const formatBirthday = (v: string) => {
  const p = parse(v);
  return p ? `${MONTHS[p.month]} ${p.day}` : "";
};

interface BirthdayPickerProps {
  value: string;
  onChange: (value: string) => void;
  /** Tighter layout for popups / modals. */
  compact?: boolean;
  className?: string;
}

export function BirthdayPicker({ value, onChange, compact = false, className }: BirthdayPickerProps) {
  const selected = parse(value);
  const [month, setMonth] = useState<number | "">(selected ? selected.month : "");
  const [day, setDay] = useState<number | "">(selected ? selected.day : "");
  // Keep a real year from an existing date of birth; otherwise use the placeholder
  const year = selected && selected.year !== BIRTHDAY_NO_YEAR ? selected.year : BIRTHDAY_NO_YEAR;

  // Sync when the value is set from outside (e.g. the account's saved birthday loads)
  useEffect(() => {
    const p = parse(value);
    if (p) {
      setMonth(p.month);
      setDay(p.day);
    }
  }, [value]);

  const emit = (m: number | "", d: number | "") => {
    if (m === "" || d === "") return;
    // Feb 29 in a real non-leap birth year → fall back to the placeholder year so the date stays valid
    const y = new Date(Date.UTC(year, m, d)).getUTCMonth() === m ? year : BIRTHDAY_NO_YEAR;
    onChange(`${y}-${pad(m + 1)}-${pad(d)}`);
  };

  const pickMonth = (m: number | "") => {
    // Clamp the day if the new month is shorter (e.g. 31 → April)
    const d = m !== "" && day !== "" && day > daysIn(m) ? daysIn(m) : day;
    setMonth(m);
    setDay(d);
    emit(m, d);
  };

  const pickDay = (d: number | "") => {
    setDay(d);
    emit(month, d);
  };

  const done = month !== "" && day !== "";
  const [open, setOpen] = useState<"month" | "day" | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // Close the popover on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const triggerCls = (active: boolean, filled: boolean) =>
    cn(
      "w-full flex items-center justify-between rounded-xl border bg-white/[0.04] pl-4 pr-3.5 font-semibold transition-colors cursor-pointer text-left",
      compact ? "py-2.5 text-sm" : "py-3.5 text-base",
      active ? "border-[#C8A96A]" : "border-white/15 hover:border-white/30",
      filled ? "text-white" : "text-white/40"
    );
  const panelCls =
    "absolute left-0 right-0 top-full mt-2 z-40 rounded-2xl border border-[#C8A96A]/30 bg-[#0b1511] shadow-[0_20px_50px_rgba(0,0,0,0.6)] p-2.5";
  const cellCls = (on: boolean) =>
    cn(
      "rounded-lg text-sm font-semibold transition-colors",
      on ? "bg-[#C8A96A] text-[#0d1612]" : "text-white/80 hover:bg-[#C8A96A]/15 hover:text-white"
    );
  const dayCount = month === "" ? 31 : daysIn(month);

  return (
    <div className={cn("w-full", className)} ref={rootRef}>
      <div
        className={cn(
          "rounded-2xl border px-4 transition-colors",
          compact ? "py-3" : "py-4",
          done ? "border-[#C8A96A]/60 bg-[#C8A96A]/10" : "border-white/10 bg-white/[0.03]"
        )}
      >
        <div className="flex items-center gap-2 mb-3">
          <CalendarDays className={cn("w-4 h-4 shrink-0", done ? "text-[#E0C68E]" : "text-white/35")} />
          <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/45">Your birthday</p>
          {done && <p className="ml-auto text-sm font-semibold text-white">{MONTHS[month as number]} {day}</p>}
        </div>

        <div className="relative grid grid-cols-[1.6fr_1fr] gap-3">
          <button
            type="button"
            aria-label="Birthday month"
            aria-expanded={open === "month"}
            onClick={() => setOpen(open === "month" ? null : "month")}
            className={triggerCls(open === "month", month !== "")}
          >
            {month === "" ? "Month" : MONTHS[month]}
            <ChevronDown className={cn("w-4 h-4 text-white/50 transition-transform", open === "month" && "rotate-180")} />
          </button>

          <button
            type="button"
            aria-label="Birthday day"
            aria-expanded={open === "day"}
            onClick={() => setOpen(open === "day" ? null : "day")}
            className={triggerCls(open === "day", day !== "")}
          >
            {day === "" ? "Day" : day}
            <ChevronDown className={cn("w-4 h-4 text-white/50 transition-transform", open === "day" && "rotate-180")} />
          </button>

          {open === "month" && (
            <div className={panelCls} role="listbox" aria-label="Choose month">
              <div className="grid grid-cols-3 gap-1.5">
                {MONTHS.map((name, m) => (
                  <button
                    key={name}
                    type="button"
                    role="option"
                    aria-selected={month === m}
                    onClick={() => {
                      pickMonth(m);
                      // Go straight on to the day
                      setOpen(day === "" ? "day" : null);
                    }}
                    className={cn(cellCls(month === m), "py-2.5")}
                  >
                    {name.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {open === "day" && (
            <div className={panelCls} role="listbox" aria-label="Choose day">
              {month !== "" && <p className="px-1 pb-2 text-[10px] uppercase tracking-[0.2em] font-bold text-[#C8A96A]/80">{MONTHS[month]}</p>}
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: dayCount }, (_, i) => i + 1).map((d) => (
                  <button
                    key={d}
                    type="button"
                    role="option"
                    aria-selected={day === d}
                    onClick={() => {
                      pickDay(d);
                      setOpen(month === "" ? "month" : null);
                    }}
                    className={cn(cellCls(day === d), "h-9")}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BirthdayPicker;
