import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { RightSidebar } from "@/components/RightSidebar";
import { MainFeed } from "@/components/MainFeed";
import { MobileActivities } from "@/components/MobileActivities";
import { PlanBanner } from "@/components/PlanBanner";
import { UpgradeModal } from "@/components/modals/UpgradeModal";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

const Index = () => {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Handle ?upgrade=true to open upgrade modal from email links
  useEffect(() => {
    if (searchParams.get('upgrade') === 'true') {
      setUpgradeModalOpen(true);
    }
  }, [searchParams]);

  // Handle scroll to element from search results or notification posts
  useEffect(() => {
    const scrollTo = searchParams.get('scrollTo');
    const postId = searchParams.get('post');
    
    if (scrollTo) {
      const timer = setTimeout(() => {
        const element = document.getElementById(scrollTo);
        if (element) {
          element.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
          });
          // Add highlight effect
          element.classList.add('ring-2', 'ring-primary', 'ring-opacity-50');
          setTimeout(() => {
            element.classList.remove('ring-2', 'ring-primary', 'ring-opacity-50');
          }, 3000);
        }
      }, 500); // Wait for content to load
      return () => clearTimeout(timer);
    }
    
    if (postId) {
      const timer = setTimeout(() => {
        const postElement = document.getElementById(`post-${postId}`);
        if (postElement) {
          postElement.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
          });
          // Add highlight effect for notifications
          postElement.classList.add('ring-2', 'ring-primary', 'ring-opacity-50', 'bg-primary/5');
          setTimeout(() => {
            postElement.classList.remove('ring-2', 'ring-primary', 'ring-opacity-50', 'bg-primary/5');
          }, 4000);
        }
      }, 1000); // Wait longer for posts to load
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={toggleSidebar} />
      
      {isMobile ? (
        // Layout Mobile
        <div className="flex flex-col w-full">
          {/* Overlay do Sidebar Mobile */}
          {sidebarOpen && (
            <div 
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}
          
          {/* Sidebar Mobile */}
          <div className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-50 transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } w-64 lg:hidden`}>
            <Sidebar />
          </div>

          {/* Conteúdo Principal Mobile */}
          <div className="flex-1">
            {/* Atividades no topo para mobile */}
            <div className="pt-4 px-4">
              <MobileActivities />
            </div>
            
            {/* Feed principal */}
            <div className="px-4">
              <PlanBanner />
              <MainFeed />
            </div>
          </div>
        </div>
      ) : (
        // Layout Desktop
        <div className="flex w-full">
          <Sidebar />
          <div className="flex-1 max-w-4xl mx-auto p-6">
            <PlanBanner />
            <MainFeed />
          </div>
          <RightSidebar />
        </div>
      )}

      <UpgradeModal 
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        reason="Escolha seu plano e tenha acesso total à Teia"
      />
    </div>
  );
};

export default Index;
