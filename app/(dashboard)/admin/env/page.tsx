import dynamic from "next/dynamic";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

const AdminEnvPage = dynamic(() => import("@/components/pages/AdminEnvPage"), { loading: () => <LoadingSpinner /> });

export default function Page() {
  return <AdminEnvPage />;
}
