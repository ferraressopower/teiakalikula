import { useAdminRole } from "@/hooks/useAdminRole";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { AdminHubLayout } from "@/components/admin-hub/AdminHubLayout";

export default function AdminHub() {
  const { isAdmin, isLoading } = useAdminRole();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <AdminHubLayout />;
}
