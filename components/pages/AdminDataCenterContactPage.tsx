"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Cake,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Mail,
  PartyPopper,
  Phone,
  ShieldCheck,
  UserRound
} from "lucide-react";
import api from "@/lib/axios";
import { day, money, TAG, type PartyMembership, type Source } from "./AdminDataCenterPage";

interface Activity {
  type: "venue_booking" | "table_booking" | "event_ticket" | "party_guest" | "signup";
  title: string;
  date: string;
  eventDate?: string;
  amount?: number;
  status?: string;
  attended?: boolean;
  bookingId?: string;
  orderId?: string;
  passCode?: string;
  details?: Record<string, string | number | boolean | undefined | null>;
}

interface FullContact {
  key: string;
  name: string;
  email: string;
  phone: string;
  sources: Source[];
  hasAccount: boolean;
  accountCreatedAt?: string;
  role?: string;
  birthday?: string;
  firstSeen: string;
  lastActivityAt: string;
  lastActivity: string;
  lastEvent?: { title: string; date: string };
  nextEvent?: { title: string; date: string };
  venueBookings: number;
  tableBookings: number;
  eventOrders: number;
  ticketsBought: number;
  partiesJoined: number;
  checkIns: number;
  totalSpent: number;
  parties: PartyMembership[];
  marketingConsent: boolean;
  utmSource?: string;
  utmCampaign?: string;
  activities: Activity[];
}

const MONEY_KEYS = new Set(["Total", "Deposit", "Balance due"]);

/** "1994-03-12" → { label: "Mar 12, 1994", age: 32, daysToNext: 101 } (calendar dates, no timezone shift) */
const birthdayInfo = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number);
  const today = new Date();
  const t = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  let age = today.getFullYear() - y;
  if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d)) age -= 1;
  let next = Date.UTC(today.getFullYear(), m - 1, d);
  if (next < t) next = Date.UTC(today.getFullYear() + 1, m - 1, d);
  return { label: day(ymd), age, daysToNext: Math.round((next - t) / 86_400_000) };
};

const to12h = (hhmm?: string) => {
  if (!hhmm || !/^\d{1,2}:\d{2}$/.test(hhmm)) return hhmm || "";
  const [h, m] = hhmm.split(":").map(Number);
  return `${((h + 11) % 12) + 1}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`;
};

const formatDetail = (k: string, v: string | number | boolean) => {
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (MONEY_KEYS.has(k) && typeof v === "number") return money(v);
  if (k === "Start time") return to12h(String(v));
  return String(v);
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
    <h2 className="text-[11px] uppercase tracking-[0.2em] text-white/50 font-bold">{title}</h2>
    {children}
  </section>
);

export default function AdminDataCenterContactPage() {
  const key = useSearchParams().get("key") || "";
  const [contact, setContact] = useState<FullContact | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!key) {
      setError("No contact selected.");
      return;
    }
    let cancelled = false;
    api
      .get("/admin/data-center/contact", { params: { key } })
      .then(({ data }) => !cancelled && setContact(data.contact))
      .catch((err) => {
        if (cancelled) return;
        const msg = err.response?.data?.message || "Could not load this contact";
        setError(msg);
        toast.error(msg);
      });
    return () => {
      cancelled = true;
    };
  }, [key]);

  const back = (
    <Link href="/admin/data-center" className="inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-white">
      <ArrowLeft className="w-4 h-4" /> Back to Data Center
    </Link>
  );

  if (error)
    return (
      <div className="p-4 sm:p-6 md:p-10 max-w-5xl mx-auto text-white space-y-4">
        {back}
        <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center text-sm text-white/60">{error}</p>
      </div>
    );
  if (!contact)
    return (
      <div className="p-10 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#C8A96A]" />
      </div>
    );

  const c = contact;
  const bday = c.birthday ? birthdayInfo(c.birthday) : null;
  const stats: Array<[string, string | number]> = [
    ["Total spent", money(c.totalSpent)],
    ["Venue bookings", c.venueBookings],
    ["Table bookings", c.tableBookings],
    ["Event orders", c.eventOrders],
    ["Tickets bought", c.ticketsBought],
    ["Parties joined", c.partiesJoined],
    ["Check-ins", c.checkIns]
  ];

  return (
    <div className="p-4 sm:p-6 md:p-10 max-w-5xl mx-auto text-white space-y-6">
      {back}

      {/* Header */}
      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-headline italic break-words">{c.name || "No name"}</h1>
        <div className="flex flex-wrap gap-1.5">
          {c.sources.map((s) => (
            <span key={s} className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${TAG[s].cls}`}>
              {TAG[s].label}
            </span>
          ))}
          {c.parties.map((p) => (
            <span
              key={p.bookingId}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-violet-500/15 text-violet-200 border border-violet-400/25"
            >
              <PartyPopper className="w-3.5 h-3.5" /> In {p.hostName}&apos;s party
            </span>
          ))}
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Contact & personal */}
        <Section title="Contact & personal">
          <div className="space-y-2.5 text-sm">
            {c.email ? (
              <a href={`mailto:${c.email}`} className="flex items-center gap-2 text-white/85 hover:text-[#E0C68E] break-all">
                <Mail className="w-4 h-4 text-[#C8A96A] shrink-0" /> {c.email}
              </a>
            ) : (
              <p className="flex items-center gap-2 text-white/40">
                <Mail className="w-4 h-4 shrink-0" /> No email
              </p>
            )}
            {c.phone ? (
              <a href={`tel:${c.phone}`} className="flex items-center gap-2 text-white/85 hover:text-[#E0C68E] font-mono">
                <Phone className="w-4 h-4 text-[#C8A96A] shrink-0" /> {c.phone}
              </a>
            ) : (
              <p className="flex items-center gap-2 text-white/40">
                <Phone className="w-4 h-4 shrink-0" /> No phone
              </p>
            )}
            <p className="flex items-center gap-2 text-white/85">
              <Cake className="w-4 h-4 text-pink-300 shrink-0" />
              {bday ? (
                <span>
                  {bday.label} <span className="text-white/50">· turns {bday.age + 1} </span>
                  <span className="text-pink-300/90">{bday.daysToNext === 0 ? "today 🎉" : `in ${bday.daysToNext} day${bday.daysToNext === 1 ? "" : "s"}`}</span>
                </span>
              ) : (
                <span className="text-white/40">No birthday on file</span>
              )}
            </p>
            <p className="flex items-center gap-2 text-white/70 text-xs">
              <UserRound className="w-4 h-4 text-[#C8A96A] shrink-0" />
              {c.hasAccount ? `Has an account${c.role === "promoter" ? " (promoter)" : ""} since ${day(c.accountCreatedAt)}` : "No account (booked or joined without signing up)"}
            </p>
            <p className="flex items-center gap-2 text-white/70 text-xs">
              <ShieldCheck className={`w-4 h-4 shrink-0 ${c.marketingConsent ? "text-emerald-400" : "text-white/30"}`} />
              {c.marketingConsent ? "Gave marketing consent" : "No marketing consent recorded"}
            </p>
          </div>
        </Section>

        {/* Overview */}
        <Section title="Overview">
          <dl className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-1.5 text-xs">
            <dt className="text-white/45">First seen</dt>
            <dd className="text-white/85">{day(c.firstSeen)}</dd>
            <dt className="text-white/45">Last activity</dt>
            <dd className="text-white/85">
              {c.lastActivity || "—"} <span className="text-white/45">· {day(c.lastActivityAt)}</span>
            </dd>
            <dt className="text-white/45">Last event</dt>
            <dd className="text-white/85">{c.lastEvent ? `${c.lastEvent.title} · ${day(c.lastEvent.date)}` : "—"}</dd>
            <dt className="text-white/45">Next event</dt>
            <dd className="text-[#E0C68E]">{c.nextEvent ? `${c.nextEvent.title} · ${day(c.nextEvent.date)}` : "—"}</dd>
            {c.utmSource && (
              <>
                <dt className="text-white/45">Came from</dt>
                <dd className="text-white/85">
                  {c.utmSource}
                  {c.utmCampaign ? ` · ${c.utmCampaign}` : ""}
                </dd>
              </>
            )}
          </dl>
        </Section>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {stats.map(([l, v]) => (
          <div key={l} className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-center">
            <p className="text-lg font-bold tabular-nums">{v}</p>
            <p className="text-[10px] text-white/45">{l}</p>
          </div>
        ))}
      </div>

      {/* Parties they're a guest at */}
      {c.parties.length > 0 && (
        <Section title={`Guest at ${c.parties.length} part${c.parties.length === 1 ? "y" : "ies"}`}>
          <ul className="space-y-2">
            {c.parties.map((p) => (
              <li key={p.bookingId} className="rounded-xl border border-violet-400/20 bg-violet-500/[0.06] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-xs space-y-0.5">
                  <p className="text-sm text-white font-semibold">
                    {p.hostName}&apos;s <span className="capitalize">{p.occasion}</span>
                  </p>
                  <p className="text-white/55 inline-flex flex-wrap items-center gap-x-3 gap-y-0.5">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="w-3 h-3" /> {day(p.eventDate)}
                      {p.eventTime ? ` · ${to12h(p.eventTime)}` : ""}
                    </span>
                    {p.hostPhone && <span className="font-mono">Host: {p.hostPhone}</span>}
                    <span className="capitalize">Pass: {p.passStatus.replace(/_/g, " ")}</span>
                    {p.checkedIn && (
                      <span className="inline-flex items-center gap-1 text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" /> Checked in
                      </span>
                    )}
                  </p>
                </div>
                <Link
                  href={`/admin/bookings/${p.bookingId}`}
                  className="self-start sm:self-center inline-flex items-center gap-1 text-[11px] font-bold text-[#E0C68E] hover:underline"
                >
                  View party <ExternalLink className="w-3 h-3" />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Full history */}
      <Section title="Full history">
        {c.activities.length === 0 ? (
          <p className="text-xs text-white/45">No activity yet.</p>
        ) : (
          <ol className="space-y-2">
            {c.activities.map((a, i) => {
              const details = Object.entries(a.details || {}).filter(
                (e): e is [string, string | number | boolean] => e[1] !== undefined && e[1] !== null && e[1] !== ""
              );
              return (
                <li key={i} className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-xs space-y-1.5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1">
                    <p className="text-sm text-white/90">{a.title}</p>
                    {a.bookingId && a.type !== "signup" && (
                      <Link href={`/admin/bookings/${a.bookingId}`} className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-[#E0C68E] hover:underline">
                        Open booking <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-white/50">
                    <span>{day(a.date)}</span>
                    {a.eventDate && (
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" /> Event {day(a.eventDate)}
                      </span>
                    )}
                    {a.amount ? <span>Paid {money(a.amount)}</span> : null}
                    {a.status && <span className="capitalize">{a.status.replace(/_/g, " ")}</span>}
                    {a.passCode && <span className="font-mono">{a.passCode}</span>}
                    {a.attended && (
                      <span className="inline-flex items-center gap-1 text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" /> Attended
                      </span>
                    )}
                  </div>
                  {details.length > 0 && (
                    <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 pt-1.5 border-t border-white/5">
                      {details.map(([k, v]) => (
                        <div key={k} className={k === "Notes" ? "col-span-2 sm:col-span-4" : ""}>
                          <dt className="text-[10px] text-white/40">{k}</dt>
                          <dd className="text-white/80 break-words">{formatDetail(k, v)}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </Section>
    </div>
  );
}
