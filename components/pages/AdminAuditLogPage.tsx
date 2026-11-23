"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  FileX2,
  History,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  ShieldAlert,
  Zap
} from "lucide-react";
import api from "@/lib/axios";
import { cn } from "@/lib/utils";

/* Admin → Audit Log: every staff / webhook create · change · delete, with before → after for each record. */

interface AuditChange {
  _id: string;
  action: "create" | "update" | "delete";
  entity: string;
  entityId: string;
  entityLabel?: string;
  changes: { field: string; before: unknown; after: unknown }[];
  snapshot?: Record<string, unknown>;
}

interface AuditRequest {
  _id: string;
  requestId: string;
  at: string;
  actor: { id?: string; name: string; email?: string; role: string };
  method: string;
  path: string;
  route?: string;
  statusCode: number;
  durationMs?: number;
  ip?: string;
  userAgent?: string;
  requestBody?: unknown;
  params?: Record<string, unknown>;
  query?: Record<string, unknown>;
  responseMessage?: string;
  changes: AuditChange[];
}

interface ListResponse {
  items: AuditRequest[];
  total: number;
  page: number;
  pages: number;
  filters: { entities: string[]; roles: string[] };
}

const ENTITY_LABEL: Record<string, string> = {
  Booking: "Booking",
  User: "User",
  Event: "Event",
  PartnerVenue: "Partner venue",
  MarketplaceBooking: "Partner-venue booking",
  Coupon: "Coupon",
  SystemSettings: "Settings",
  Table: "Table",
  SlotLock: "Slot lock",
  DailyTableLock: "Table lock",
  GuestPass: "Guest pass",
  Ticket: "Ticket",
  TicketOrder: "Ticket order",
  Blog: "Blog post",
  Gallery: "Gallery photo",
  VenueBlock: "Venue calendar block"
};
const entityName = (e: string) => ENTITY_LABEL[e] || e.replace(/([a-z])([A-Z])/g, "$1 $2");

const ACTION_STYLE = {
  create: { label: "Created", icon: FilePlus2, cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  update: { label: "Changed", icon: Pencil, cls: "bg-sky-500/15 text-sky-300 border-sky-500/30" },
  delete: { label: "Deleted", icon: FileX2, cls: "bg-red-500/15 text-red-300 border-red-500/30" }
} as const;

const ROLE_LABEL: Record<string, string> = {
  admin: "Admin",
  owner: "Owner",
  staff: "Employee",
  promoter: "Promoter",
  venue_owner: "Venue owner",
  seo: "SEO",
  system: "Automatic"
};

const fmtTime = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "America/New_York"
  });

const isIsoDate = (v: unknown) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v);
const showValue = (v: unknown): string => {
  if (v === null || v === undefined || v === "") return "—";
  if (isIsoDate(v)) return `${fmtTime(v as string)} (NY)`;
  if (typeof v === "object") return JSON.stringify(v, null, 2);
  return String(v);
};

/** "Changed Booking · Maria Lopez (+2 more)" or the endpoint when nothing was changed. */
const headline = (r: AuditRequest) => {
  const first = r.changes[0];
  if (first) {
    const more = r.changes.length - 1;
    return `${ACTION_STYLE[first.action].label} ${entityName(first.entity)}${first.entityLabel ? ` · ${first.entityLabel}` : ""}${more > 0 ? ` (+${more} more)` : ""}`;
  }
  const verb = { POST: "Action", PUT: "Update", PATCH: "Update", DELETE: "Delete" }[r.method] || r.method;
  return `${verb}: ${r.route || r.path}`;
};

const recordLink = (c: AuditChange) =>
  c.action !== "delete" && c.entity === "Booking" && c.entityId ? `/admin/bookings/${c.entityId}` : c.entity === "User" ? "/admin/users" : null;

const JsonBlock = ({ value }: { value: unknown }) => (
  <pre className="text-[11px] leading-relaxed text-white/75 bg-black/40 border border-white/10 rounded-lg p-3 overflow-x-auto max-h-80 whitespace-pre-wrap break-all">
    {value === undefined || value === null ? "—" : JSON.stringify(value, null, 2)}
  </pre>
);

function ChangeCard({ c }: { c: AuditChange }) {
  const [showSnapshot, setShowSnapshot] = useState(false);
  const style = ACTION_STYLE[c.action];
  const Icon = style.icon;
  const link = recordLink(c);
  return (
    <div className="rounded-xl border border-white/10 bg-black/20 p-3 space-y-2.5">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-bold", style.cls)}>
          <Icon className="w-3 h-3" /> {style.label}
        </span>
        <span className="font-semibold text-white">{entityName(c.entity)}</span>
        {c.entityLabel && <span className="text-white/70">· {c.entityLabel}</span>}
        <span className="text-[10px] font-mono text-white/35">{c.entityId}</span>
        {link && (
          <Link href={link} className="text-[11px] text-[#C8A96A] underline ml-auto">
            Open record
          </Link>
        )}
      </div>

      {c.action === "update" && c.changes.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[520px]">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-widest text-white/40">
                <th className="py-1.5 pr-3 font-bold w-1/5">Field</th>
                <th className="py-1.5 pr-3 font-bold w-2/5">Before</th>
                <th className="py-1.5 font-bold w-2/5">After</th>
              </tr>
            </thead>
            <tbody>
              {c.changes.map((ch) => (
                <tr key={ch.field} className="border-t border-white/5 align-top">
                  <td className="py-1.5 pr-3 font-mono text-[#E0C68E]">{ch.field}</td>
                  <td className="py-1.5 pr-3">
                    <pre className="whitespace-pre-wrap break-all text-red-200/80 bg-red-500/5 rounded px-2 py-1 max-h-48 overflow-auto">{showValue(ch.before)}</pre>
                  </td>
                  <td className="py-1.5">
                    <pre className="whitespace-pre-wrap break-all text-emerald-200/90 bg-emerald-500/5 rounded px-2 py-1 max-h-48 overflow-auto">{showValue(ch.after)}</pre>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {c.snapshot && (
        <div>
          <button type="button" onClick={() => setShowSnapshot((s) => !s)} className="text-[11px] text-white/60 hover:text-white inline-flex items-center gap-1">
            <ChevronDown className={cn("w-3 h-3 transition-transform", showSnapshot && "rotate-180")} />
            {c.action === "delete" ? "Full record as it was before deletion" : "Full record as created"}
          </button>
          {showSnapshot && (
            <div className="mt-2">
              <JsonBlock value={c.snapshot} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function RequestRow({ r }: { r: AuditRequest }) {
  const [open, setOpen] = useState(false);
  const failed = r.statusCode >= 400;
  const isSystem = r.actor?.role === "system";
  return (
    <div className={cn("rounded-2xl border bg-white/[0.03]", failed ? "border-red-500/25" : "border-white/10")}>
      <button type="button" onClick={() => setOpen((o) => !o)} className="w-full text-left p-4 flex flex-wrap items-start gap-3">
        <span
          className={cn(
            "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
            isSystem ? "bg-sky-500/15 text-sky-300" : failed ? "bg-red-500/15 text-red-300" : "bg-[#C8A96A]/15 text-[#C8A96A]"
          )}
        >
          {isSystem ? <Zap className="w-4 h-4" /> : failed ? <ShieldAlert className="w-4 h-4" /> : <History className="w-4 h-4" />}
        </span>
        <div className="flex-1 min-w-0 space-y-1">
          <p className="text-sm font-semibold text-white break-words">{headline(r)}</p>
          <p className="text-xs text-white/55">
            <span className="text-white/80 font-medium">{r.actor?.name || "Unknown"}</span>
            {r.actor?.email && <span> · {r.actor.email}</span>}
            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-white/10 text-[10px] uppercase tracking-wider">{ROLE_LABEL[r.actor?.role] || r.actor?.role}</span>
          </p>
          <p className="text-[11px] text-white/40 font-mono break-all">
            {r.method} {r.route || r.path}
          </p>
        </div>
        <div className="text-right space-y-1 shrink-0">
          <p className="text-xs text-white/70">{fmtTime(r.at)}</p>
          <span
            className={cn(
              "inline-block px-2 py-0.5 rounded-full text-[10px] font-bold",
              failed ? "bg-red-500/15 text-red-300" : "bg-emerald-500/15 text-emerald-300"
            )}
          >
            {failed ? `Failed · ${r.statusCode}` : "Success"}
          </span>
          <p className="text-[10px] text-white/40">
            {r.changes.length} record{r.changes.length === 1 ? "" : "s"} affected
          </p>
        </div>
        <ChevronDown className={cn("w-4 h-4 text-white/40 mt-1 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-4 border-t border-white/10 pt-4">
          {r.responseMessage && (
            <p className={cn("text-xs rounded-lg px-3 py-2", failed ? "bg-red-500/10 text-red-200" : "bg-white/5 text-white/75")}>
              Result: {r.responseMessage}
            </p>
          )}

          <div className="space-y-2">
            <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">What changed</p>
            {r.changes.length ? (
              r.changes.map((c) => <ChangeCard key={c._id} c={c} />)
            ) : (
              <p className="text-xs text-white/45">No records were changed by this action{failed ? " (it failed)" : ""}.</p>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1.5">
              <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Details submitted</p>
              <JsonBlock value={r.requestBody && Object.keys(r.requestBody as object).length ? r.requestBody : r.params} />
            </div>
            <div className="space-y-1.5 text-xs">
              <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Request</p>
              <dl className="grid grid-cols-[110px_1fr] gap-y-1.5 text-white/70">
                <dt className="text-white/40">When</dt>
                <dd>{fmtTime(r.at)} (New York)</dd>
                <dt className="text-white/40">Endpoint</dt>
                <dd className="font-mono break-all">
                  {r.method} {r.path}
                </dd>
                <dt className="text-white/40">Status</dt>
                <dd>
                  {r.statusCode}
                  {r.durationMs !== undefined ? ` · ${r.durationMs} ms` : ""}
                </dd>
                <dt className="text-white/40">IP address</dt>
                <dd className="font-mono">{r.ip || "—"}</dd>
                <dt className="text-white/40">Device</dt>
                <dd className="break-all">{r.userAgent || "—"}</dd>
                <dt className="text-white/40">Request ID</dt>
                <dd className="font-mono text-[10px] break-all">{r.requestId}</dd>
              </dl>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminAuditLogPage() {
  const [data, setData] = useState<ListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ role: "", entity: "", action: "", status: "", from: "", to: "" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get("/admin/audit-logs", { params: { page, limit: 30, q: search || undefined, ...filters } });
      setData(res);
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Couldn't load the audit log");
    } finally {
      setLoading(false);
    }
  }, [page, search, filters]);

  useEffect(() => {
    void load();
  }, [load]);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setSearch(q.trim());
    }, 400);
    return () => clearTimeout(t);
  }, [q]);

  const setFilter = (k: keyof typeof filters, v: string) => {
    setPage(1);
    setFilters((f) => ({ ...f, [k]: v }));
  };

  const select = "bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-[#C8A96A]";
  const anyFilter = search || Object.values(filters).some(Boolean);

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-6 min-h-screen">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-[#C8A96A] block">Security &amp; tracing</span>
          <h1 className="text-3xl md:text-4xl font-headline italic text-white">Audit Log</h1>
          <p className="text-xs text-white/60 max-w-2xl">
            Every create, change and delete made by staff — and by automatic webhooks (Zelle, Stripe, GHL) — with who did it, when, what they
            submitted and exactly what changed in each record (before → after). Passwords and secrets are hidden. Kept for 12 months.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white/80 hover:border-[#C8A96A] hover:text-[#C8A96A]"
        >
          <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} /> Refresh
        </button>
      </header>

      {/* Filters */}
      <div className="grid gap-3 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search staff, email, record name / ID, endpoint, message…"
            className="w-full bg-white/5 border border-white/15 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-[#C8A96A]"
          />
        </div>
        <input type="date" value={filters.from} onChange={(e) => setFilter("from", e.target.value)} className={select} aria-label="From date" />
        <input type="date" value={filters.to} onChange={(e) => setFilter("to", e.target.value)} className={select} aria-label="To date" />
        <select value={filters.role} onChange={(e) => setFilter("role", e.target.value)} className={select} aria-label="Who">
          <option value="" className="bg-[#0d1612]">Everyone</option>
          {(data?.filters.roles || []).map((r) => (
            <option key={r} value={r} className="bg-[#0d1612]">
              {ROLE_LABEL[r] || r}
            </option>
          ))}
        </select>
        <select value={filters.entity} onChange={(e) => setFilter("entity", e.target.value)} className={select} aria-label="Record type">
          <option value="" className="bg-[#0d1612]">All record types</option>
          {(data?.filters.entities || []).map((e) => (
            <option key={e} value={e} className="bg-[#0d1612]">
              {entityName(e)}
            </option>
          ))}
        </select>
        <select value={filters.action} onChange={(e) => setFilter("action", e.target.value)} className={select} aria-label="Action">
          <option value="" className="bg-[#0d1612]">Created, changed &amp; deleted</option>
          <option value="create" className="bg-[#0d1612]">Created</option>
          <option value="update" className="bg-[#0d1612]">Changed</option>
          <option value="delete" className="bg-[#0d1612]">Deleted</option>
        </select>
        <select value={filters.status} onChange={(e) => setFilter("status", e.target.value)} className={select} aria-label="Result">
          <option value="" className="bg-[#0d1612]">Success &amp; failed</option>
          <option value="ok" className="bg-[#0d1612]">Successful only</option>
          <option value="failed" className="bg-[#0d1612]">Failed only</option>
        </select>
      </div>

      <div className="flex items-center justify-between text-xs text-white/50">
        <span>{data ? `${data.total.toLocaleString("en-US")} action${data.total === 1 ? "" : "s"}` : " "}</span>
        {anyFilter && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setSearch("");
              setPage(1);
              setFilters({ role: "", entity: "", action: "", status: "", from: "", to: "" });
            }}
            className="text-[#C8A96A] underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {loading && !data ? (
        <p className="flex items-center gap-2 text-white/60 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading audit log…
        </p>
      ) : data?.items.length ? (
        <div className="space-y-3">
          {data.items.map((r) => (
            <RequestRow key={r._id} r={r} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center space-y-2">
          <History className="w-10 h-10 text-[#C8A96A] mx-auto" />
          <p className="text-white font-semibold">{anyFilter ? "Nothing matches these filters" : "No activity recorded yet"}</p>
          <p className="text-sm text-white/50">Staff changes will appear here as they happen.</p>
        </div>
      )}

      {data && data.pages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/70 disabled:opacity-30"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm text-white/70">
            Page {data.page} of {data.pages}
          </span>
          <button
            type="button"
            disabled={page >= data.pages}
            onClick={() => setPage((p) => p + 1)}
            className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/70 disabled:opacity-30"
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
