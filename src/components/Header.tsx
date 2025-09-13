
import { Search, Settings, Menu, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserAvatarDropdown } from "./UserAvatarDropdown";
import { OnlineUsersModal } from "./modals/OnlineUsersModal";
import { GlobalSearchModal } from "./GlobalSearchModal";
import { ThemeToggle } from "./ThemeToggle";
import { NotificationsDropdown } from "./NotificationsDropdown";

import { useUserPermissions } from "@/hooks/useUserPermissions";
import { useNavigate } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState, useEffect } from "react";
import { useNotificationPermission } from "@/hooks/useNotificationPermission";

interface HeaderProps {
  onMenuToggle?: () => void;
}

export function Header({ onMenuToggle }: HeaderProps) {
  const { permissions } = useUserPermissions();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [showOnlineUsersModal, setShowOnlineUsersModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const { requestPermission, permission, supported } = useNotificationPermission();

  // Auto-request notification permission after a delay when user first visits
  useEffect(() => {
    if (supported && permission === 'default') {
      const timer = setTimeout(() => {
        requestPermission();
      }, 5000); // Wait 5 seconds before requesting

      return () => clearTimeout(timer);
    }
  }, [supported, permission, requestPermission]);

  const handleAdminSettings = () => {
    navigate('/admin');
  };

  const handleSearchClick = () => {
    setShowSearchModal(true);
  };

  const handleLogoClick = () => {
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-16 items-center justify-between px-4">
        
        {/* Logo with mobile menu */}
        <div className="flex items-center space-x-2">
          {isMobile && (
            <Button 
              variant="ghost" 
              size="icon"
              onClick={onMenuToggle}
              className="mr-2"
            >
              <Menu className="h-5 w-5" />
            </Button>
          )}
          <div 
            className="h-8 w-8 rounded-lg bg-gradient-primary flex items-center justify-center cursor-pointer hover:scale-105 transition-transform" 
            onClick={handleLogoClick}
          >
            <span className="text-primary-foreground font-bold text-lg">N</span>
          </div>
          {!isMobile && (
            <h1 
              className="text-xl font-bold bg-gradient-neon bg-clip-text text-transparent cursor-pointer hover:opacity-80 transition-opacity"
              onClick={handleLogoClick}
            >
              Nexus Hub
            </h1>
          )}
        </div>

        {/* Search Bar */}
        {!isMobile ? (
          <div className="flex-1 max-w-md mx-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Buscar posts, espaços, membros..." 
                className="pl-10 bg-gaming-surface border-border/50 focus:border-primary cursor-pointer"
                onClick={handleSearchClick}
                readOnly
              />
            </div>
          </div>
        ) : (
          /* Mobile Search Icon */
          <div className="flex items-center space-x-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleSearchClick}
            >
              <Search className="h-5 w-5" />
            </Button>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center space-x-2">
          {/* Theme Toggle */}
          <ThemeToggle />
          
          {/* Mobile Online Users Icon */}
          {isMobile && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setShowOnlineUsersModal(true)}
            >
              <Users className="h-5 w-5" />
            </Button>
          )}

          {/* Notifications */}
          <NotificationsDropdown />
          
          {permissions.isAdmin && (
            <Button variant="ghost" size="icon" onClick={handleAdminSettings}>
              <Settings className="h-5 w-5" />
            </Button>
          )}

          {/* User Avatar */}
          <UserAvatarDropdown />
        </div>
      </div>

      {/* Online Users Modal for Mobile */}
      <OnlineUsersModal 
        open={showOnlineUsersModal} 
        onOpenChange={setShowOnlineUsersModal} 
      />

      {/* Global Search Modal */}
      <GlobalSearchModal 
        open={showSearchModal} 
        onOpenChange={setShowSearchModal} 
      />
    </header>
  );
}
