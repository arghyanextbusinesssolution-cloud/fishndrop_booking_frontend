import { NavBar } from "@/components/shared/NavBar";
import VendorProfilePublic from "@/components/vendors/VendorProfilePublic";

export const metadata = { title: "Event Vendor | Tropica NYC" };

export default function Page({ params }: { params: { slug: string } }) {
  return (
    <div className="min-h-screen bg-[#0b0704]">
      <NavBar />
      <main className="pt-28 pb-16 px-4">
        <VendorProfilePublic slug={params.slug} />
      </main>
    </div>
  );
}
