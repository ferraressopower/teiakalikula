import { useState } from "react";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { RightSidebar } from "@/components/RightSidebar";
import { QuizGallery } from "@/components/QuizGallery";
import { QuizProgressBar } from "@/components/QuizProgressBar";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSubscription } from "@/hooks/useSubscription";
import { AccessRestrictionMessage } from "@/components/AccessRestrictionMessage";

const Learning = () => {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { canAccessFeature } = useSubscription();

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Se não pode acessar aprendizado, mostrar mensagem de restrição
  if (!canAccessFeature('spaces')) {
    return (
      <div className="min-h-screen bg-background">
        <Header onMenuToggle={toggleSidebar} />
        
        {isMobile ? (
          <div className="flex flex-col w-full">
            <div className="flex-1 p-4">
              <AccessRestrictionMessage 
                feature="spaces"
                title="Área de Aprendizado Exclusiva"
                description="O acesso completo ao aprendizado com quizzes ilimitados é exclusivo para membros Pro."
                className="max-w-2xl mx-auto mt-8"
              />
            </div>
          </div>
        ) : (
          <div className="flex w-full">
            <Sidebar />
            <div className="flex-1 max-w-4xl mx-auto p-6">
              <AccessRestrictionMessage 
                feature="spaces"
                title="Área de Aprendizado Exclusiva"
                description="O acesso completo ao aprendizado com quizzes ilimitados é exclusivo para membros Pro."
                className="mt-8"
              />
            </div>
            <RightSidebar />
          </div>
        )}
      </div>
    );
  }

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
            <div className="max-w-full mx-auto p-4">
              <QuizProgressBar />
              <QuizGallery />
            </div>
          </div>
        </div>
      ) : (
        // Layout Desktop
        <div className="flex w-full">
          <Sidebar />
          <div className="flex-1 max-w-6xl mx-auto p-6">
            <QuizProgressBar />
            <QuizGallery />
          </div>
          <RightSidebar />
        </div>
      )}
    </div>
  );
};

export default Learning;