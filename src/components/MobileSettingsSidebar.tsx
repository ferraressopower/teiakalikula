import { User, Bell, Shield, Crown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

interface MobileSettingsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const settingsTabs = [
  { id: "account", label: "Conta", icon: User },
  { id: "notifications", label: "Notificações", icon: Bell },
  { id: "privacy", label: "Privacidade", icon: Shield },
  { id: "subscription", label: "Assinatura", icon: Crown },
];

export function MobileSettingsSidebar({ isOpen, onClose, activeTab, onTabChange }: MobileSettingsSidebarProps) {
  const handleTabClick = (tabId: string) => {
    onTabChange(tabId);
    onClose();
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="left" className="w-72 p-0">
        <SheetHeader className="p-4 border-b">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-lg font-semibold">Configurações</SheetTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </SheetHeader>
        
        <div className="p-4 space-y-2">
          {settingsTabs.map((tab) => (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? "gaming" : "ghost"}
              className="w-full justify-start h-12"
              onClick={() => handleTabClick(tab.id)}
            >
              <tab.icon className="h-5 w-5 mr-3" />
              {tab.label}
            </Button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}