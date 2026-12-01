import { Suspense } from "react";
import dynamic from "next/dynamic";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

const AdminDataCenterContactPage = dynamic(() => import("@/components/pages/AdminDataCenterContactPage"), { loading: () => <LoadingSpinner /> });

/** One Data Center contact's full profile: /admin/data-center/contact?key=p:9175550142 */
export default function Page() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <AdminDataCenterContactPage />
    </Suspense>
  );
}
