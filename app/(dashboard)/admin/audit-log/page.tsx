import dynamic from "next/dynamic";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

const AdminAuditLogPage = dynamic(() => import("@/components/pages/AdminAuditLogPage"), { loading: () => <LoadingSpinner /> });

export default function Page() {
  return <AdminAuditLogPage />;
}
