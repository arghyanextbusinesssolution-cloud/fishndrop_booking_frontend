"use client";

import { useEffect, useState } from "react";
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
  const selectCls = cn(
    "w-full appearance-none rounded-xl border bg-white/[0.04] pl-4 pr-10 font-semibold text-white focus:outline-none focus:border-[#C8A96A] transition-colors cursor-pointer [color-scheme:dark]",
    compact ? "py-2.5 text-sm" : "py-3.5 text-base",
    "border-white/15 hover:border-white/30"
  );

  return (
    <div className={cn("w-full", className)}>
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

        <div className="grid grid-cols-[1.6fr_1fr] gap-3">
          <label className="relative block">
            <span className="sr-only">Month</span>
            <select
              aria-label="Birthday month"
              value={month === "" ? "" : String(month)}
              onChange={(e) => pickMonth(e.target.value === "" ? "" : Number(e.target.value))}
              className={selectCls}
            >
              <option value="" className="bg-[#0b1511]">Month</option>
              {MONTHS.map((name, m) => (
                <option key={name} value={m} className="bg-[#0b1511]">
                  {name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50" />
          </label>

          <label className="relative block">
            <span className="sr-only">Day</span>
            <select
              aria-label="Birthday day"
              value={day === "" ? "" : String(day)}
              onChange={(e) => pickDay(e.target.value === "" ? "" : Number(e.target.value))}
              className={selectCls}
            >
              <option value="" className="bg-[#0b1511]">Day</option>
              {Array.from({ length: month === "" ? 31 : daysIn(month) }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d} className="bg-[#0b1511]">
                  {d}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50" />
          </label>
        </div>
      </div>
    </div>
  );
}

export default BirthdayPicker;
