"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ArrowLeft, ArrowRight, Camera, ChefHat, Check, Loader2, Music2, Sparkles, Trash2, Video, ImagePlus } from "lucide-react";
import api from "@/lib/axios";
import { cn } from "@/lib/utils";
import { resizeImageFile } from "@/lib/imageResize";
import { useAuthStore } from "@/store/authStore";
import type { User } from "@/types";
import { tropicaChip, tropicaGoldButton } from "@/components/auth/TropicaAuthShell";
import { DynamicFieldsForm, inputCls, labelCls } from "./DynamicFields";
import { RatesEditor } from "./RatesEditor";
import { DAYS, VendorCategory, VendorRates, apiError, emptyService } from "./types";

export const CategoryIcon = ({ icon, className }: { icon: string; className?: string }) => {
  const Icon = icon === "music" ? Music2 : icon === "chef" ? ChefHat : icon === "camera" ? Camera : icon === "video" ? Video : Sparkles;
  return <Icon className={className} />;
};

const STEPS = ["Your service", "Account", "About you", "Photos", "Rates", "Availability"];

/** Public "Join as a vendor" signup → pending profile; Tropica calls and activates. */
export default function VendorJoinPage() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const [categories, setCategories] = useState<VendorCategory[] | null>(null);
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const [categorySlug, setCategorySlug] = useState("");
  const [account, setAccount] = useState({ contactName: "", email: "", phone: "", password: "", businessName: "" });
  const [about, setAbout] = useState({ bio: "", yearsExperience: "", instagram: "", website: "", baseCity: "", serviceArea: "", minGuests: "1", maxGuests: "200" });
  const [details, setDetails] = useState<Record<string, unknown>>({});
  const [photoUrl, setPhotoUrl] = useState<string>("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [videoLinks, setVideoLinks] = useState<string>("");
  const [rates, setRates] = useState<VendorRates>({ services: [], standardOptIn: false });
  const [availableDays, setAvailableDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [agree, setAgree] = useState(false);

  useEffect(() => {
    api
      .get("/vendors/categories")
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => setCategories([]));
  }, []);

  const category = categories?.find((c) => c.slug === categorySlug);

  // Pre-select ?category=dj
  useEffect(() => {
    if (!categories || categorySlug) return;
    const q = new URLSearchParams(window.location.search).get("category");
    if (q && categories.some((c) => c.slug === q)) setCategorySlug(q);
  }, [categories, categorySlug]);

  const pickCategory = (slug: string) => {
    // Re-picking the same service (after going Back) keeps what was already filled in.
    if (slug !== categorySlug) {
      setCategorySlug(slug);
      setDetails({});
      const c = categories?.find((x) => x.slug === slug);
      setRates({ services: c?.standardPackages.length ? [] : [emptyService()], standardOptIn: Boolean(c?.standardPackages.length) });
    }
    // Let the selected glow show for a beat, then move on automatically.
    window.setTimeout(() => {
      setStep(1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 260);
  };

  const addImages = async (files: FileList | null, single = false) => {
    if (!files?.length) return;
    try {
      if (single) {
        setPhotoUrl(await resizeImageFile(files[0], 700));
        return;
      }
      const room = 8 - photos.length;
      const next: string[] = [];
      for (const f of Array.from(files).slice(0, room)) next.push(await resizeImageFile(f, 1400, 0.82));
      setPhotos((p) => [...p, ...next]);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const validate = (): string | null => {
    if (step === 0 && !category) return "Please choose your service";
    if (step === 1) {
      if (!account.contactName.trim()) return "Please enter your name";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account.email.trim())) return "Please enter a valid email";
      if (account.phone.replace(/\D/g, "").length < 10) return "Please enter a valid phone number — we'll call you on it";
      if (account.password.length < 8) return "Password must be at least 8 characters";
    }
    if (step === 2 && category) {
      for (const f of category.profileFields) {
        if (!f.required) continue;
        const v = details[f.key];
        if (v == null || v === "" || (Array.isArray(v) && !v.length)) return `Please fill in "${f.label}"`;
      }
      if (about.bio.trim().length < 30) return "Please write a short bio (at least a couple of sentences)";
    }
    if (step === 3 && !photoUrl) return "Please add a profile photo";
    if (step === 4) {
      const named = rates.services.filter((s) => s.name.trim());
      if (!rates.standardOptIn && !named.length) return "Please add at least one package (or offer the standard package)";
      if (named.some((s) => s.mode !== "quote" && !s.payout)) return "Please enter what you earn for each package";
    }
    if (step === 5) {
      if (!availableDays.length) return "Please choose at least one day you work";
      if (!agree) return "Please accept the vendor terms";
    }
    return null;
  };

  const next = () => {
    const err = validate();
    if (err) return void toast.error(err);
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else void submit();
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      const { data } = await api.post(
        "/vendors/apply",
        {
          ...account,
          businessName: account.businessName || account.contactName,
          categorySlug,
          ...about,
          details,
          photoUrl,
          photos,
          videoLinks: videoLinks.split(/\s+/).filter(Boolean),
          rates: { ...rates, services: rates.services.filter((s) => s.name.trim()) },
          availableDays,
          agreeToTerms: agree
        },
        { timeout: 90000 }
      );
      setAuth({ ...(data.user as User), id: data.user.id }, data.token);
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      toast.error(apiError(err, "Couldn't send your application"));
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="text-center space-y-5 py-2">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#C8A96A]/15 border border-[#E0C68E] flex items-center justify-center shadow-[0_0_30px_-6px_rgba(224,184,110,0.7)]">
          <Check className="w-8 h-8 text-[#F1D9A0]" />
        </div>
        <h2 className="font-headline text-2xl sm:text-3xl font-bold text-white">Application received!</h2>
        <p className="text-sm text-white/60 max-w-md mx-auto">
          Thanks {account.contactName.split(" ")[0]}. Our team will review your profile and <strong className="text-white">call you at {account.phone}</strong>.
          Once we activate you, your profile goes live and customers can book you.
        </p>
        <Link href="/vendor-portal" className={tropicaGoldButton}>
          Open my vendor portal <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* progress */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.22em]">
          <span className="text-[#E0C68E]">
            Step {step + 1} of {STEPS.length}
          </span>
          <span className="text-white/60">{STEPS[step]}</span>
        </div>
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${STEPS.length}, minmax(0, 1fr))` }}>
          {STEPS.map((s, i) => (
            <span
              key={s}
              title={s}
              className={cn(
                "h-1 rounded-full transition-all",
                i < step ? "bg-[#C8A96A]/70" : i === step ? "bg-gradient-to-r from-[#F1D9A0] to-[#B8934E] shadow-[0_0_10px_rgba(224,184,110,0.7)]" : "bg-white/10"
              )}
            />
          ))}
        </div>
      </div>

      <section className="space-y-6">
        {step === 0 &&
          (!categories ? (
            <div className="py-10 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-[#E0C68E]" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {categories.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => pickCategory(c.slug)}
                  className={cn(
                    "relative text-left rounded-2xl border p-3.5 sm:p-5 transition-all cursor-pointer",
                    categorySlug === c.slug
                      ? "border-[#E0C68E] bg-[#C8A96A]/15 shadow-[0_0_24px_-6px_rgba(224,184,110,0.6)]"
                      : "border-[#C8A96A]/20 bg-black/40 hover:border-[#C8A96A]/50"
                  )}
                >
                  {categorySlug === c.slug && (
                    <span className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-5 h-5 rounded-full bg-[#E0C68E] text-[#1a1208] flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                  <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl border border-[#C8A96A]/40 bg-black/50 flex items-center justify-center">
                    <CategoryIcon icon={c.icon} className="w-5 h-5 text-[#E0C68E]" />
                  </span>
                  <p className="mt-2.5 sm:mt-3 font-headline text-base sm:text-xl leading-tight text-white">{c.name}</p>
                  {c.tagline && <p className="text-[11px] sm:text-xs leading-snug text-white/50 mt-1">{c.tagline}</p>}
                </button>
              ))}
            </div>
          ))}

        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Your full name *</label>
              <input className={inputCls} value={account.contactName} onChange={(e) => setAccount({ ...account, contactName: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Business / stage name</label>
              <input
                className={inputCls}
                placeholder="e.g. DJ Spinz, Chef Nadia's Kitchen"
                value={account.businessName}
                onChange={(e) => setAccount({ ...account, businessName: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Email (your login) *</label>
              <input type="email" className={inputCls} value={account.email} onChange={(e) => setAccount({ ...account, email: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Mobile phone *</label>
              <input type="tel" className={inputCls} placeholder="We'll call you here" value={account.phone} onChange={(e) => setAccount({ ...account, phone: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Create a password *</label>
              <input
                type="password"
                autoComplete="new-password"
                className={inputCls}
                placeholder="At least 8 characters"
                value={account.password}
                onChange={(e) => setAccount({ ...account, password: e.target.value })}
              />
            </div>
          </div>
        )}

        {step === 2 && category && (
          <div className="space-y-6">
            <div>
              <label className={labelCls}>Bio — tell customers about you *</label>
              <textarea rows={4} className={inputCls} value={about.bio} onChange={(e) => setAbout({ ...about, bio: e.target.value })} />
            </div>
            <DynamicFieldsForm fields={category.profileFields} value={details} onChange={setDetails} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Years of experience</label>
                <input type="number" min={0} className={inputCls} value={about.yearsExperience} onChange={(e) => setAbout({ ...about, yearsExperience: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Based in</label>
                <input className={inputCls} placeholder="Brooklyn, NY" value={about.baseCity} onChange={(e) => setAbout({ ...about, baseCity: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Areas you serve</label>
                <input
                  className={inputCls}
                  placeholder="All 5 boroughs, Long Island, North Jersey…"
                  value={about.serviceArea}
                  onChange={(e) => setAbout({ ...about, serviceArea: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Smallest event (guests)</label>
                <input type="number" min={1} className={inputCls} value={about.minGuests} onChange={(e) => setAbout({ ...about, minGuests: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Largest event (guests)</label>
                <input type="number" min={1} className={inputCls} value={about.maxGuests} onChange={(e) => setAbout({ ...about, maxGuests: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Instagram</label>
                <input className={inputCls} placeholder="@yourhandle" value={about.instagram} onChange={(e) => setAbout({ ...about, instagram: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Website</label>
                <input className={inputCls} placeholder="https://" value={about.website} onChange={(e) => setAbout({ ...about, website: e.target.value })} />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="flex items-center gap-5">
              <label className="relative w-24 h-24 rounded-full border-2 border-dashed border-[#C8A96A]/50 bg-black/50 flex items-center justify-center cursor-pointer overflow-hidden shrink-0 hover:border-[#E0C68E]">
                {photoUrl ? <img src={photoUrl} alt="" className="w-full h-full object-cover" /> : <Camera className="w-7 h-7 text-[#E0C68E]" />}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => void addImages(e.target.files, true)} />
              </label>
              <div>
                <p className="text-sm font-semibold text-white">Profile photo *</p>
                <p className="text-xs text-white/50">A clear photo of you or your logo. This shows on your card in the booking popup.</p>
              </div>
            </div>
            <div>
              <p className={labelCls}>Portfolio photos (up to 8)</p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {photos.map((p, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-[#C8A96A]/30">
                    <img src={p} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      aria-label="Remove photo"
                      onClick={() => setPhotos(photos.filter((_, j) => j !== i))}
                      className="absolute top-1 right-1 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                {photos.length < 8 && (
                  <label className="aspect-square rounded-xl border-2 border-dashed border-[#C8A96A]/25 bg-black/40 flex flex-col items-center justify-center text-[#E0C68E]/60 cursor-pointer hover:border-[#E0C68E]">
                    <ImagePlus className="w-6 h-6" />
                    <span className="text-[10px] mt-1">Add</span>
                    <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => void addImages(e.target.files)} />
                  </label>
                )}
              </div>
            </div>
            <div>
              <label className={labelCls}>Video links (YouTube, Instagram, Vimeo — one per line)</label>
              <textarea rows={3} className={inputCls} value={videoLinks} onChange={(e) => setVideoLinks(e.target.value)} />
            </div>
          </div>
        )}

        {step === 4 && category && (
          <RatesEditor value={rates} onChange={setRates} standardPackages={category.standardPackages} markupPct={category.markupPct} categoryName={category.name} />
        )}

        {step === 5 && (
          <div className="space-y-6">
            <div>
              <p className={labelCls}>Days you usually work</p>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((d, i) => {
                  const on = availableDays.includes(i);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setAvailableDays(on ? availableDays.filter((x) => x !== i) : [...availableDays, i])}
                      className={cn(tropicaChip(on), "flex-none w-14")}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-white/40 mt-2">You can block specific dates any time from your portal.</p>
            </div>
            <label className="flex items-start gap-3 rounded-xl border border-[#C8A96A]/20 bg-black/40 p-4 text-xs leading-relaxed text-white/65 cursor-pointer">
              <input type="checkbox" className="mt-1 accent-[#C8A96A]" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              <span>
                I agree to the Tropica vendor terms: customers book and pay through Tropica, Tropica adds its service fee on top of my rates, my rates
                are approved by Tropica before going live, and I won&apos;t take Tropica customers off-platform. I confirm the information above is true.
              </span>
            </label>
          </div>
        )}

        <div className="flex items-center gap-3 pt-2">
          {step > 0 && (
            <button
              type="button"
              onClick={() => {
                setStep(step - 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              disabled={submitting}
              aria-label="Back"
              title="Back"
              className="shrink-0 w-12 h-12 rounded-full border border-[#C8A96A]/40 bg-black/40 text-[#E0C68E] flex items-center justify-center hover:bg-[#C8A96A]/10 hover:border-[#E0C68E] transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <button type="button" onClick={next} disabled={submitting} className={cn(tropicaGoldButton, "flex-1 rounded-full")}>
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {step === STEPS.length - 1 ? (submitting ? "Sending…" : "Submit application") : "Continue"}
            {!submitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </section>
    </div>
  );
}
