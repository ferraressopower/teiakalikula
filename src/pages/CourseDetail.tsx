import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { useCourseDetail } from '@/hooks/useCourseDetail';
import { useSubscription } from '@/hooks/useSubscription';
import { useUserPermissions } from '@/hooks/useUserPermissions';
import { useIsMobile } from '@/hooks/use-mobile';
import { UpgradeModal } from '@/components/modals/UpgradeModal';
import { ModuleList } from '@/components/course/ModuleList';
import { LessonPlayer } from '@/components/course/LessonPlayer';
import { LessonComments } from '@/components/course/LessonComments';
import { CourseHeader } from '@/components/course/CourseHeader';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CourseDetail = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  const { subscription } = useSubscription();
  const { permissions } = useUserPermissions();

  // Check access
  const isSubscriber = subscription?.subscribed && subscription.subscription_tier !== 'free';
  const hasAccess = permissions.isAdmin || isSubscriber;

  const {
    course,
    modules,
    currentLesson,
    setCurrentLesson,
    comments,
    progress,
    loading,
    commentsLoading,
    markLessonComplete,
    addComment,
    toggleCommentLike,
    navigateLesson
  } = useCourseDetail(courseId);

  // Show upgrade modal if no access
  useEffect(() => {
    if (!loading && !hasAccess) {
      setUpgradeModalOpen(true);
    }
  }, [loading, hasAccess]);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header onMenuToggle={toggleSidebar} />
        <div className="flex w-full">
          <Sidebar />
          <div className="flex-1 p-6 space-y-6">
            <Skeleton className="w-full h-12" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <Skeleton className="w-full aspect-video rounded-xl" />
                <Skeleton className="w-full h-32" />
              </div>
              <div className="space-y-4">
                <Skeleton className="w-full h-64" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold">Curso não encontrado</h2>
          <Button variant="outline" onClick={() => navigate('/member-area')} className="mt-4">
            Voltar para Área de Membros
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={toggleSidebar} />

      {isMobile ? (
        <div className="flex flex-col w-full">
          {/* Mobile Sidebar Overlay */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          {/* Mobile Sidebar */}
          <div
            className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-50 transition-transform duration-300 ease-in-out ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } w-64 lg:hidden`}
          >
            <Sidebar />
          </div>

          {/* Mobile Content */}
          <div className="flex-1 px-4 py-6 space-y-6">
            <Button variant="ghost" size="sm" onClick={() => navigate('/member-area')} className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>

            <CourseHeader course={course} progress={progress} />

            {hasAccess ? (
              <>
                <LessonPlayer
                  lesson={currentLesson}
                  onComplete={() => currentLesson && markLessonComplete(currentLesson.id)}
                  onNext={() => navigateLesson('next')}
                  onPrev={() => navigateLesson('prev')}
                />

                <ModuleList
                  modules={modules}
                  currentLessonId={currentLesson?.id}
                  onSelectLesson={setCurrentLesson}
                />

                <LessonComments
                  comments={comments}
                  loading={commentsLoading}
                  onAddComment={addComment}
                  onToggleLike={toggleCommentLike}
                />
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Você precisa de uma assinatura para acessar este conteúdo.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex w-full">
          <Sidebar />
          <div className="flex-1 max-w-7xl mx-auto p-6 space-y-6">
            <Button variant="ghost" size="sm" onClick={() => navigate('/member-area')} className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar para Área de Membros
            </Button>

            <CourseHeader course={course} progress={progress} />

            {hasAccess ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content - Player and Comments */}
                <div className="lg:col-span-2 space-y-6">
                  <LessonPlayer
                    lesson={currentLesson}
                    onComplete={() => currentLesson && markLessonComplete(currentLesson.id)}
                    onNext={() => navigateLesson('next')}
                    onPrev={() => navigateLesson('prev')}
                  />

                  <LessonComments
                    comments={comments}
                    loading={commentsLoading}
                    onAddComment={addComment}
                    onToggleLike={toggleCommentLike}
                  />
                </div>

                {/* Sidebar - Modules */}
                <div className="lg:col-span-1">
                  <ModuleList
                    modules={modules}
                    currentLessonId={currentLesson?.id}
                    onSelectLesson={setCurrentLesson}
                  />
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Você precisa de uma assinatura para acessar este conteúdo.</p>
              </div>
            )}
          </div>
        </div>
      )}

      <UpgradeModal
        isOpen={upgradeModalOpen}
        onClose={() => {
          setUpgradeModalOpen(false);
          if (!hasAccess) navigate('/member-area');
        }}
        reason="Desbloqueie este curso e todo o conteúdo exclusivo com uma assinatura"
      />
    </div>
  );
};

export default CourseDetail;
