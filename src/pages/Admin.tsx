import { useState } from "react";
import { 
  Users, Shield, Settings, BarChart3, MessageSquare, Flag, 
  Trophy, Bell, Eye, Menu 
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/AdminSidebar";
import { useUserPermissions } from "@/hooks/useUserPermissions";
import { Navigate } from "react-router-dom";

// Components for each admin section
import { AdminOverview } from "@/components/admin/AdminOverview";
import { AdminUsers } from "@/components/admin/AdminUsers";
import { AdminQuizzes } from "@/components/admin/AdminQuizzes";
import { AdminAchievements } from "@/components/admin/AdminAchievements";
import { AdminGroups } from "@/components/admin/AdminGroups";
import { AdminPosts } from "@/components/admin/AdminPosts";
import { AdminGamification } from "@/components/admin/AdminGamification";
import { AdminSettings } from "@/components/admin/AdminSettings";
import { AdminNotifications } from "@/components/admin/AdminNotifications";
import { AdminGarden } from "@/components/admin/AdminGarden";

export default function Admin() {
  const { permissions } = useUserPermissions();
  const [activeSection, setActiveSection] = useState("overview");

  // Redireciona se não for admin
  if (!permissions.isAdmin) {
    return <Navigate to="/" replace />;
  }

  const renderContent = () => {
    switch (activeSection) {
      case "overview":
        return <AdminOverview />;
      case "users":
        return <AdminUsers />;
      case "quizzes":
        return <AdminQuizzes />;
      case "achievements":
        return <AdminAchievements />;
      case "groups":
        return <AdminGroups />;
      case "posts":
        return <AdminPosts />;
      case "gamification":
        return <AdminGamification />;
      case "settings":
        return <AdminSettings />;
      case "notifications":
        return <AdminNotifications />;
      case "garden":
        return <AdminGarden />;
      default:
        return <AdminOverview />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SidebarProvider>
        <div className="flex min-h-screen w-full">
          <AdminSidebar 
            activeSection={activeSection} 
            onSectionChange={setActiveSection} 
          />
          
          <main className="flex-1 overflow-hidden">
            {/* Header */}
            <header className="bg-card border-b border-border px-4 py-3 md:px-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <SidebarTrigger />
                  <div>
                    <h1 className="text-xl font-bold text-foreground">Painel de Administração</h1>
                    <p className="text-sm text-muted-foreground">Gerencie e monitore a comunidade</p>
                  </div>
                </div>
              </div>
            </header>

            {/* Content */}
            <div className="p-4 md:p-6 overflow-y-auto">
              {renderContent()}
            </div>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
}