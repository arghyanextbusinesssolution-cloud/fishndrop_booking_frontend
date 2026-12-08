"use client";

import AdminVendorDetailPage from "@/components/vendors/admin/AdminVendorDetailPage";

export default function Page({ params }: { params: { id: string } }) {
  return <AdminVendorDetailPage id={params.id} />;
}
