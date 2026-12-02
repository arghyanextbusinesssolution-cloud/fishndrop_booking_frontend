"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, Server, ShieldAlert, Trash2 } from "lucide-react";
import api from "@/lib/axios";

interface EnvField {
  key: string;
  label: string;
  group: string;
  help: string;
  secret?: boolean;
  options?: string[];
  url?: boolean;
  /** server = the server's .env sets it (wins) · admin = value saved here is in use · none = not set anywhere */
  source: "server" | "admin" | "none";
  adminValue: string;
  adminPreview: string;
  hasAdminValue: boolean;
  livePreview: string;
  updatedAt?: string;
  updatedBy?: string;
}

const SOURCE: Record<EnvField["source"], { label: string; cls: string }> = {
  server: { label: "Set on server", cls: "bg-sky-500/15 text-sky-300 border-sky-400/25" },
  admin: { label: "Using admin value", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-400/25" },
  none: { label: "Not set", cls: "bg-amber-500/15 text-amber-300 border-amber-400/25" }
};

export default function AdminEnvPage() {
  const [fields, setFields] = useState<EnvField[] | null>(null);
  /** Only the fields the admin touched: key → new value ("" = clear) */
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [show, setShow] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  const load = () =>
    api
      .get("/admin/env")
      .then(({ data }) => setFields(data.fields))
      .catch((err) => toast.error(err.response?.data?.message || "Could not load environment settings"));

  useEffect(() => {
    void load();
  }, []);

  const groups = useMemo(() => {
    const m = new Map<string, EnvField[]>();
    (fields || []).forEach((f) => m.set(f.group, [...(m.get(f.group) || []), f]));
    return [...m.entries()];
  }, [fields]);

  const dirty = Object.keys(draft).length > 0;

  const save = async () => {
    setSaving(true);
    setErrors({});
    try {
      const { data } = await api.put("/admin/env", { values: draft });
      setFields(data.fields);
      setDraft({});
      setShow({});
      toast.success("Saved — applied right away");
    } catch (err: any) {
      setErrors(err.response?.data?.errors || {});
      toast.error(err.response?.data?.message || "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const set = (key: string, value: string) => setDraft((d) => ({ ...d, [key]: value }));
  const undo = (key: string) =>
    setDraft((d) => {
      const { [key]: _drop, ...rest } = d;
      return rest;
    });

  const input =
    "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-[#C8A96A] placeholder:text-white/25 disabled:opacity-40";

  return (
    <div className="p-4 sm:p-6 md:p-10 max-w-4xl mx-auto text-white space-y-6 pb-28">
      <header className="space-y-2">
        <p className="text-[10px] uppercase tracking-[0.25em] text-[#C8A96A] font-bold inline-flex items-center gap-1.5">
          <KeyRound className="w-3.5 h-3.5" /> Admin
        </p>
        <h1 className="text-3xl font-headline italic">Environment</h1>
        <p className="text-xs text-white/55 max-w-2xl">
          Backend settings for the AI bot and GHL. A value saved here is used <strong className="text-white/80">only when the server&apos;s own
          .env doesn&apos;t set it</strong> — the server always wins. Changes apply immediately, no restart needed.
        </p>
      </header>

      <div className="flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/[0.07] px-4 py-3 text-xs text-amber-100/90">
        <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0 text-amber-300" />
        <span>
          Tokens and secrets are stored in the database and never shown again after saving — only the last 4 characters. Only owners/admins can
          open this page.
        </span>
      </div>

      {!fields ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-[#C8A96A]" />
        </div>
      ) : (
        groups.map(([group, list]) => (
          <section key={group} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 space-y-5">
            <h2 className="text-[11px] uppercase tracking-[0.2em] text-white/50 font-bold">{group}</h2>
            {list.map((f) => {
              const fromServer = f.source === "server";
              const editing = f.key in draft;
              const value = editing ? draft[f.key] : f.secret ? "" : f.adminValue;
              return (
                <div key={f.key} className="space-y-1.5 border-t border-white/5 pt-4 first:border-0 first:pt-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor={f.key} className="text-sm font-semibold text-white/90">
                      {f.label} <code className="ml-1.5 text-[10px] font-normal text-white/35">{f.key}</code>
                    </label>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${SOURCE[f.source].cls}`}>
                      {fromServer ? <Server className="w-3 h-3" /> : f.source === "admin" ? <CheckCircle2 className="w-3 h-3" /> : null}
                      {SOURCE[f.source].label}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/45">{f.help}</p>

                  {fromServer ? (
                    <p className="text-xs text-white/60 font-mono rounded-lg bg-black/25 border border-white/10 px-3 py-2">
                      {f.livePreview || "set"} <span className="font-sans text-white/40">· from the server .env (change it there)</span>
                    </p>
                  ) : (
                    <>
                      <div className="flex gap-2">
                        {f.options ? (
                          <select
                            id={f.key}
                            value={value}
                            onChange={(e) => set(f.key, e.target.value)}
                            className={`${input} font-sans cursor-pointer`}
                          >
                            <option value="" className="bg-[#0c1612]">
                              — not set —
                            </option>
                            {f.options.map((o) => (
                              <option key={o} value={o} className="bg-[#0c1612]">
                                {o}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <div className="relative flex-1">
                            <input
                              id={f.key}
                              type={f.secret && !show[f.key] ? "password" : "text"}
                              autoComplete="off"
                              spellCheck={false}
                              value={value}
                              onChange={(e) => set(f.key, e.target.value)}
                              placeholder={f.secret && f.hasAdminValue ? `Saved (${f.adminPreview}) — type to replace` : f.url ? "https://…" : ""}
                              className={`${input} ${f.secret ? "pr-10" : ""}`}
                            />
                            {f.secret && (
                              <button
                                type="button"
                                onClick={() => setShow((s) => ({ ...s, [f.key]: !s[f.key] }))}
                                aria-label={show[f.key] ? "Hide" : "Show"}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-white/40 hover:text-white cursor-pointer"
                              >
                                {show[f.key] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            )}
                          </div>
                        )}
                        {f.hasAdminValue && !editing && (
                          <button
                            type="button"
                            onClick={() => set(f.key, "")}
                            title="Clear the saved value"
                            className="shrink-0 px-3 rounded-xl border border-white/15 text-white/50 hover:text-red-300 hover:border-red-400/40 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-white/35">
                        {editing && (
                          <>
                            <span className="text-[#E0C68E]">{draft[f.key] ? "Unsaved change" : "Will be cleared on save"}</span>
                            <button type="button" onClick={() => undo(f.key)} className="underline hover:text-white cursor-pointer">
                              undo
                            </button>
                          </>
                        )}
                        {f.updatedAt && !editing && (
                          <span>
                            Saved {new Date(f.updatedAt).toLocaleString()}
                            {f.updatedBy ? ` by ${f.updatedBy}` : ""}
                          </span>
                        )}
                      </div>
                      {errors[f.key] && <p className="text-xs text-red-300">{errors[f.key]}</p>}
                    </>
                  )}
                </div>
              );
            })}
          </section>
        ))
      )}

      {/* Sticky save bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 pointer-events-none">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-10 pb-4">
          <div
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border border-[#C8A96A]/30 bg-[#0c1612]/95 backdrop-blur px-4 py-3 shadow-2xl transition-all ${
              dirty ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
            }`}
          >
            <span className="text-xs text-white/70">
              {Object.keys(draft).length} unsaved change{Object.keys(draft).length === 1 ? "" : "s"}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraft({});
                  setErrors({});
                }}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs font-bold text-white/70 hover:text-white cursor-pointer"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={save}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#C8A96A] hover:bg-[#d8b97a] text-[#0d1612] text-xs font-black uppercase tracking-wider disabled:opacity-50 cursor-pointer"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
