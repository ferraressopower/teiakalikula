import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Webhook,
  Zap,
  Mail,
  Clock,
  ArrowLeft,
  BarChart3,
  Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { AdminHubDashboard } from "./AdminHubDashboard";
import { AdminHubWebhooks } from "./AdminHubWebhooks";
import { AdminHubAutomations } from "./AdminHubAutomations";
import { AdminHubEmailSettings } from "./AdminHubEmailSettings";
import { AdminHubSessionsTab } from "./AdminHubSessionsTab";
import { AdminHubEmailAnalytics } from "./AdminHubEmailAnalytics";

type TabId = "dashboard" | "users" | "webhooks" | "automations" | "email-analytics" | "email" | "sessions";

const tabs: { id: TabId; label: string; icon: React.ElementType; disabled?: boolean }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "users", label: "Usuários", icon: Users },
  { id: "webhooks", label: "Webhooks", icon: Webhook },
  { id: "automations", label: "Automações", icon: Zap },
  { id: "email-analytics", label: "Email Analytics", icon: BarChart3 },
  { id: "email", label: "Email", icon: Mail },
  { id: "sessions", label: "Sessões", icon: Clock },
];

export function AdminHubLayout() {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [sheetOpen, setSheetOpen] = useState(false);
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const handleTabChange = (tabId: TabId) => {
    setActiveTab(tabId);
    setSheetOpen(false);
  };

  const sidebarContent = (
    <>
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => navigate("/")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-sm font-bold text-foreground">Painel Avançado</h2>
            <p className="text-xs text-muted-foreground">Sistema Admin</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-2 space-y-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => !tab.disabled && handleTabChange(tab.id)}
              disabled={tab.disabled}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                activeTab === tab.id
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
                tab.disabled && "opacity-40 cursor-not-allowed"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
              {tab.disabled && (
                <span className="ml-auto text-[10px] bg-muted px-1.5 py-0.5 rounded">
                  Fase 4+
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border">
        <p className="text-[10px] text-muted-foreground text-center">
          Sistema Administrativo v1.0
        </p>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile header with hamburger */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 h-12 bg-card border-b border-border flex items-center px-3 gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSheetOpen(true)}>
          <Menu className="h-5 w-5" />
        </Button>
        <span className="text-sm font-bold text-foreground">Painel Avançado</span>
      </div>

      {/* Mobile Sheet sidebar */}
      {isMobile && (
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetContent side="left" className="p-0 w-64 flex flex-col">
            <SheetHeader className="sr-only">
              <SheetTitle>Menu</SheetTitle>
            </SheetHeader>
            {sidebarContent}
          </SheetContent>
        </Sheet>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 border-r border-border bg-card flex-col shrink-0">
        {sidebarContent}
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto mt-12 md:mt-0">
        {activeTab === "dashboard" && <AdminHubDashboard />}
        {activeTab === "users" && <AdminHubUsersTab />}
        {activeTab === "webhooks" && <AdminHubWebhooks />}
        {activeTab === "automations" && <AdminHubAutomations />}
        {activeTab === "email-analytics" && <AdminHubEmailAnalytics onNavigateTab={handleTabChange} />}
        {activeTab === "email" && <AdminHubEmailSettings />}
        {activeTab === "sessions" && <AdminHubSessionsTab />}
      </main>
    </div>
  );
}

function AdminHubUsersTab() {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold text-foreground mb-4">Gestão de Usuários</h1>
      <p className="text-muted-foreground text-sm">
        Funcionalidade completa de gestão de usuários será expandida nas próximas fases.
      </p>
    </div>
  );
}
