import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { TropicaAuthShell } from "@/components/auth/TropicaAuthShell";
import VendorJoinPage from "@/components/vendors/VendorJoinPage";

export const metadata = {
  title: "Join as a Vendor | Tropica Event Services",
  description: "DJs, private chefs, photographers and videographers: get booked for events at Tropica NYC and partner venues."
};

export default function Page() {
  return (
    <TropicaAuthShell
      eyebrow="Tropica Event Services"
      title="Join as a vendor"
      subtitle="DJs, private chefs, photographers and videographers: get booked for parties at Tropica and our partner venues."
      tagline="Event Vendors"
      size="xl"
      footer={
        <div className="space-y-3 text-center">
          <p>
            Already applied?{" "}
            <Link href="/vendor-login" className="text-[#E0C68E] hover:text-white transition-colors uppercase tracking-widest text-[10px] font-bold">
              Sign in
            </Link>
          </p>
          <p className="text-[10px] text-white/35 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Your details are only shared with the Tropica team.
          </p>
        </div>
      }
    >
      <VendorJoinPage />
    </TropicaAuthShell>
  );
}
