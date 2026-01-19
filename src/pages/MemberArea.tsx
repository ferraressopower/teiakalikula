import { useState } from 'react';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { AnimatedStrip } from '@/components/member-area/AnimatedStrip';
import { BannerSlider } from '@/components/member-area/BannerSlider';
import { CourseGrid } from '@/components/member-area/CourseGrid';
import { ManageBannersModal } from '@/components/modals/ManageBannersModal';
import { ManageCoursesModal } from '@/components/modals/ManageCoursesModal';
import { useMemberArea } from '@/hooks/useMemberArea';
import { useIsMobile } from '@/hooks/use-mobile';
import { Skeleton } from '@/components/ui/skeleton';

const MemberArea = () => {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bannersModalOpen, setBannersModalOpen] = useState(false);
  const [coursesModalOpen, setCoursesModalOpen] = useState(false);

  const { banners, courses, loading } = useMemberArea();

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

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
          <div
            className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-50 transition-transform duration-300 ease-in-out ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } w-64 lg:hidden`}
          >
            <Sidebar />
          </div>

          {/* Conteúdo Principal Mobile */}
          <div className="flex-1 px-4 py-6 space-y-8">
            {loading ? (
              <>
                <Skeleton className="w-full h-48 rounded-xl" />
                <div className="space-y-4">
                  <Skeleton className="w-48 h-8" />
                  <div className="grid grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                      <Skeleton key={i} className="w-full aspect-video rounded-lg" />
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <AnimatedStrip />
                <BannerSlider
                  banners={banners}
                  onEditClick={() => setBannersModalOpen(true)}
                />
                <CourseGrid
                  courses={courses}
                  onEditClick={() => setCoursesModalOpen(true)}
                />
              </>
            )}
          </div>
        </div>
      ) : (
        // Layout Desktop - Sem RightSidebar para ocupar tela cheia
        <div className="flex w-full">
          <Sidebar />
          <div className="flex-1 max-w-7xl mx-auto p-6 space-y-8">
            {loading ? (
              <>
                <Skeleton className="w-full h-80 rounded-xl" />
                <div className="space-y-4">
                  <Skeleton className="w-64 h-8" />
                  <div className="grid grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map((i) => (
                      <Skeleton key={i} className="w-full aspect-video rounded-lg" />
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <AnimatedStrip />
                <BannerSlider
                  banners={banners}
                  onEditClick={() => setBannersModalOpen(true)}
                />
                <CourseGrid
                  courses={courses}
                  onEditClick={() => setCoursesModalOpen(true)}
                />
              </>
            )}
          </div>
        </div>
      )}

      {/* Admin Modals */}
      <ManageBannersModal
        isOpen={bannersModalOpen}
        onClose={() => setBannersModalOpen(false)}
      />
      <ManageCoursesModal
        isOpen={coursesModalOpen}
        onClose={() => setCoursesModalOpen(false)}
      />
    </div>
  );
};

export default MemberArea;
