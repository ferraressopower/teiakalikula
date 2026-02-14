import { useState } from 'react';
import { Play, Lock, Crown, BookOpen, Clock, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useSubscription } from '@/hooks/useSubscription';
import { useUserPermissions } from '@/hooks/useUserPermissions';
import { UpgradeModal } from '@/components/modals/UpgradeModal';
import { FlippingCard } from '@/components/ui/flipping-card';
import { Course } from '@/hooks/useMemberArea';
import { CourseProgress } from '@/hooks/useCoursesProgress';
import { useNavigate } from 'react-router-dom';

interface CourseCardProps {
  course: Course;
  progress?: CourseProgress;
}

export function CourseCard({ course, progress }: CourseCardProps) {
  const { subscription, loading: subscriptionLoading } = useSubscription();
  const { permissions, loading: permissionsLoading } = useUserPermissions();
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const navigate = useNavigate();

  const isLoading = subscriptionLoading || permissionsLoading;
  const isSubscriber = subscription?.subscribed && subscription.subscription_tier !== 'free';
  // Free courses are accessible to everyone
  const hasAccess = permissions.isAdmin || isSubscriber || course.is_free;

  const hasStarted = progress && progress.percentage > 0;
  const isCompleted = progress && progress.percentage === 100;

  const handleClick = () => {
    // Block clicks while loading to prevent showing upgrade modal incorrectly
    if (isLoading) return;
    
    if (hasAccess) {
      navigate(`/course/${course.id}`);
    } else {
      setUpgradeModalOpen(true);
    }
  };

  const getButtonText = () => {
    if (!hasAccess) return 'Desbloquear';
    if (isCompleted) return 'Reassistir';
    if (hasStarted) return 'Continuar';
    return 'Começar';
  };

  // Front content of the card
  const frontContent = (
    <div className="h-full flex flex-col">
      {/* Cover Image */}
      <div className="relative aspect-video overflow-hidden">
        {course.cover_image ? (
          <img
            src={course.cover_image}
            alt={course.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
            <Play className="h-12 w-12 text-primary/50" />
          </div>
        )}
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60" />
        
        {/* Play Button */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${
            isLoading || hasAccess 
              ? 'bg-gradient-to-r from-primary to-accent' 
              : 'bg-muted/90'
          }`}>
            {isLoading || hasAccess ? (
              <Play className="h-7 w-7 text-primary-foreground ml-1" />
            ) : (
              <Lock className="h-6 w-6 text-muted-foreground" />
            )}
          </div>
        </div>

        {/* Badge: Free course or Pro badge - only show for non-subscribers */}
        {!isSubscriber && !permissions.isAdmin && (
          course.is_free ? (
            <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-gradient-to-r from-primary to-accent backdrop-blur-sm px-2.5 py-1 rounded-full">
              <Gift className="h-3.5 w-3.5 text-white" />
              <span className="text-xs font-medium text-white">Gratuito</span>
            </div>
          ) : (
            <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-background/90 backdrop-blur-sm px-2.5 py-1 rounded-full">
              <Crown className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-medium text-foreground">Pro</span>
            </div>
          )
        )}

        {/* Progress indicators - shown when user has access and started */}
        {hasAccess && hasStarted && (
          <>
            {/* Text indicators above progress bar */}
            <div className="absolute bottom-6 left-3 right-3 flex items-center justify-between text-xs text-white font-medium drop-shadow-lg">
              <span>{progress.completed}/{progress.total} aulas</span>
              <span>{progress.percentage}%</span>
            </div>
            {/* Progress bar at the bottom of image */}
            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-white/20">
              <div 
                className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-300"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
          </>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-semibold text-foreground line-clamp-2">
          {course.title}
        </h3>
        {course.description && (
          <p className="text-sm text-muted-foreground mt-1.5 line-clamp-2 whitespace-pre-line">
            {course.description}
          </p>
        )}
      </div>
    </div>
  );

  // Back content of the card
  const backContent = (
    <div className="h-full flex flex-col p-5 bg-gradient-to-br from-card to-muted/30">
      {/* Title */}
      <h3 className="font-bold text-lg text-foreground mb-3">
        {course.title}
      </h3>
      
      {/* Full description */}
      <p className="text-sm text-muted-foreground flex-1 overflow-y-auto mb-4 whitespace-pre-line scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/15 hover:scrollbar-thumb-white/30 scrollbar-thumb-rounded-full">
        {course.description || 'Explore este curso e aprenda novos conhecimentos sobre ervas e fitoterapia.'}
      </p>

      {/* Stats */}
      {hasAccess && progress && (
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <BookOpen className="h-4 w-4 text-primary" />
            <span>{progress.completed} de {progress.total} aulas concluídas</span>
          </div>
          <Progress 
            value={progress.percentage} 
            className="h-2 bg-muted"
          />
        </div>
      )}

      {/* CTA Button */}
      <Button 
        variant={hasAccess ? "default" : "outline"} 
        size="lg"
        className={`w-full ${hasAccess ? 'bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          handleClick();
        }}
      >
        {!hasAccess && <Crown className="h-4 w-4 mr-2" />}
        {hasAccess && <Play className="h-4 w-4 mr-2" />}
        {getButtonText()}
      </Button>
    </div>
  );

  return (
    <>
      <FlippingCard
        frontContent={frontContent}
        backContent={backContent}
        height={320}
        onClick={handleClick}
        className="cursor-pointer"
      />

      <UpgradeModal 
        isOpen={upgradeModalOpen} 
        onClose={() => setUpgradeModalOpen(false)}
        reason="Desbloqueie este curso e todo o conteúdo exclusivo com um plano Pro"
      />
    </>
  );
}
