"use client";

import { useCallback, useEffect, useState } from "react";
import api from "@/lib/axios";
import type { PriceOption, ProfileField, StandardPackage, VendorRates } from "../types";

export interface VendorMe {
  vendor: {
    _id: string;
    slug: string;
    status: "pending" | "info_requested" | "active" | "rejected" | "paused";
    statusReason?: string;
    businessName: string;
    contactName: string;
    email: string;
    phone: string;
    bio?: string;
    yearsExperience?: number;
    instagram?: string;
    website?: string;
    details: Record<string, unknown>;
    photoUrl?: string;
    coverUrl?: string;
    photos: string[];
    videoLinks: string[];
    baseCity?: string;
    serviceArea?: string;
    travelsUpToMiles?: number;
    minGuests: number;
    maxGuests: number;
    rates: VendorRates;
    pendingRates?: VendorRates;
    availableDays: number[];
    blockedDates: string[];
    leadTimeDays: number;
    ratingAvg: number;
    ratingCount: number;
  };
  category: { _id: string; name: string; slug: string; profileFields: ProfileField[]; standardPackages: StandardPackage[]; markupPct: number } | null;
  stats: { openRequests: number; upcoming: number; payoutPending: number; payoutPaid: number };
  preview: PriceOption[];
}

export function useVendorMe() {
  const [data, setData] = useState<VendorMe | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => {
    try {
      const { data } = await api.get("/vendors/portal/me");
      setData(data);
      setError(null);
    } catch (err) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Couldn't load your profile");
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { data, error, reload, setData };
}
