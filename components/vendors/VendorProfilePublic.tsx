"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import api from "@/lib/axios";
import { VendorQuickProfile } from "./VendorPickerModal";
import type { PublicVendor } from "./types";

/** Read-only vendor profile (shared by vendors/admins). Booking happens only in the venue wizard's add-ons step. */
export default function VendorProfilePublic({ slug }: { slug: string }) {
  const [vendor, setVendor] = useState<PublicVendor | null | undefined>(undefined);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/vendors/profile/${slug}`);
      setVendor(data.vendor);
    } catch {
      setVendor(null);
    }
  }, [slug]);
  useEffect(() => {
    void load();
  }, [load]);

  if (vendor === undefined) {
    return (
      <div className="py-24 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#C8A96A]" />
      </div>
    );
  }
  if (vendor === null) {
    return (
      <div className="text-center py-24 space-y-4">
        <p className="text-white/60">This vendor isn&apos;t available.</p>
        <Link href="/book-venue" className="text-[#C8A96A] underline">
          Book a venue
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {vendor.coverUrl && <img src={vendor.coverUrl} alt="" className="w-full h-56 sm:h-72 object-cover rounded-3xl border border-white/10" />}
      <h1 className="font-headline italic text-4xl sm:text-5xl text-white">{vendor.businessName}</h1>
      <div className="rounded-3xl border border-white/10 bg-[#0d1612]/90 p-6">
        <VendorQuickProfile v={vendor} />
      </div>
      <div className="rounded-3xl border border-[#C8A96A]/30 bg-[#C8A96A]/[0.06] p-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-white/70 max-w-md">
          Want {vendor.businessName} at your party? Book your venue and add them at the <strong className="text-white">Add-ons</strong> step.
        </p>
        <Link href="/book-venue" className="flex items-center gap-2 rounded-full bg-[#C8A96A] text-[#0d1612] px-6 py-3 font-bold text-sm">
          Book a venue <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
