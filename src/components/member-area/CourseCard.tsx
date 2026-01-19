import { useState } from 'react';
import { Play, Lock, Crown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useSubscription } from '@/hooks/useSubscription';
import { useUserPermissions } from '@/hooks/useUserPermissions';
import { UpgradeModal } from '@/components/modals/UpgradeModal';
import { Course } from '@/hooks/useMemberArea';
import { CourseProgress } from '@/hooks/useCoursesProgress';
import { useNavigate } from 'react-router-dom';

interface CourseCardProps {
  course: Course;
  progress?: CourseProgress;
}

export function CourseCard({ course, progress }: CourseCardProps) {
  const { subscription } = useSubscription();
  const { permissions } = useUserPermissions();
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const navigate = useNavigate();

  // Admins sempre têm acesso
  // Assinantes de qualquer plano pago (não-free) têm acesso
  const isSubscriber = subscription?.subscribed && subscription.subscription_tier !== 'free';
  const hasAccess = permissions.isAdmin || isSubscriber;

  const hasStarted = progress && progress.percentage > 0;
  const isCompleted = progress && progress.percentage === 100;

  const handleClick = () => {
    if (hasAccess) {
      navigate(`/course/${course.id}`);
    } else {
      setUpgradeModalOpen(true);
    }
  };

  const getButtonText = () => {
    if (!hasAccess) {
      return (
        <>
          <Crown className="h-4 w-4 mr-2" />
          Desbloquear
        </>
      );
    }
    if (isCompleted) {
      return (
        <>
          <Play className="h-4 w-4 mr-2" />
          Reassistir
        </>
      );
    }
    if (hasStarted) {
      return (
        <>
          <Play className="h-4 w-4 mr-2" />
          Continuar
        </>
      );
    }
    return (
      <>
        <Play className="h-4 w-4 mr-2" />
        Começar
      </>
    );
  };

  return (
    <>
      <Card 
        className="group cursor-pointer overflow-hidden bg-card hover:bg-card/80 border-border hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-1"
        onClick={handleClick}
      >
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
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
          
          {/* Play Button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 ${
              hasAccess 
                ? 'bg-primary/90 group-hover:bg-primary group-hover:scale-110' 
                : 'bg-muted/90'
            }`}>
              {hasAccess ? (
                <Play className="h-6 w-6 text-primary-foreground ml-1" />
              ) : (
                <Lock className="h-5 w-5 text-muted-foreground" />
              )}
            </div>
          </div>

          {/* Lock Badge for non-subscribers */}
          {!hasAccess && (
            <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-background/90 backdrop-blur-sm px-2.5 py-1 rounded-full">
              <Crown className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-medium text-foreground">Pro</span>
            </div>
          )}

          {/* Progress Badge - shown when user has access and started the course */}
          {hasAccess && hasStarted && (
            <div className="absolute bottom-3 left-3 right-3">
              <div className="bg-black/70 backdrop-blur-sm rounded-lg px-3 py-2">
                <div className="flex items-center justify-between text-xs text-white mb-1.5">
                  <span className="opacity-80">{progress.completed}/{progress.total} aulas</span>
                  <span className="font-semibold">{progress.percentage}%</span>
                </div>
                <Progress 
                  value={progress.percentage} 
                  className="h-1.5 bg-white/20"
                />
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        <CardContent className="p-4">
          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
            {course.title}
          </h3>
          {course.description && (
            <p className="text-sm text-muted-foreground mt-1.5 line-clamp-2">
              {course.description}
            </p>
          )}
          
          {/* CTA Button */}
          <Button 
            variant={hasAccess ? "default" : "outline"} 
            size="sm" 
            className="w-full mt-4"
            onClick={(e) => {
              e.stopPropagation();
              handleClick();
            }}
          >
            {getButtonText()}
          </Button>
        </CardContent>
      </Card>

      <UpgradeModal 
        isOpen={upgradeModalOpen} 
        onClose={() => setUpgradeModalOpen(false)}
        reason="Desbloqueie este curso e todo o conteúdo exclusivo com um plano Pro"
      />
    </>
  );
}
