import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { CourseProgress, CourseLesson } from '@/hooks/useCourseDetail';
import { BookOpen, Play, RotateCcw } from 'lucide-react';

interface CourseHeaderProps {
  course: {
    title: string;
    description: string | null;
    cover_image: string | null;
  };
  progress: CourseProgress;
  nextLesson?: CourseLesson | null;
  onContinueWatching?: () => void;
}

export function CourseHeader({ course, progress, nextLesson, onContinueWatching }: CourseHeaderProps) {
  const isCompleted = progress.percentage === 100;
  const hasStarted = progress.percentage > 0;

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      {/* Cover Image with Continue Watching Overlay */}
      <div className="relative h-48 lg:h-64">
        {course.cover_image ? (
          <img
            src={course.cover_image}
            alt={course.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5" />
        )}
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/20" />
        
        {/* Content overlay */}
        <div className="absolute inset-0 flex flex-col justify-end p-6">
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-4">{course.title}</h1>
          
          {/* Continue Watching Card - Glassmorphism style */}
          {progress.totalLessons > 0 && (
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 max-w-md">
              {/* Progress indicator */}
              <div className="flex items-center gap-3 mb-3">
                <div className="flex-1">
                  <div className="flex items-center justify-between text-sm text-white/80 mb-1">
                    <span>{progress.completedLessons} de {progress.totalLessons} aulas</span>
                    <span className="font-semibold text-white">{progress.percentage}%</span>
                  </div>
                  <Progress value={progress.percentage} className="h-2 bg-white/20" />
                </div>
              </div>

              {/* Continue button */}
              {nextLesson && onContinueWatching && (
                <div className="space-y-2">
                  <Button
                    onClick={onContinueWatching}
                    className="w-full bg-white text-black hover:bg-white/90 font-semibold"
                    size="lg"
                  >
                    {isCompleted ? (
                      <>
                        <RotateCcw className="h-5 w-5 mr-2" />
                        Reassistir Curso
                      </>
                    ) : hasStarted ? (
                      <>
                        <Play className="h-5 w-5 mr-2" />
                        Continuar Assistindo
                      </>
                    ) : (
                      <>
                        <Play className="h-5 w-5 mr-2" />
                        Começar Curso
                      </>
                    )}
                  </Button>
                  {hasStarted && !isCompleted && (
                    <p className="text-xs text-white/70 text-center truncate">
                      Próxima: {nextLesson.title}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Course Info */}
      <div className="p-6">
        {course.description && (
          <p className="text-muted-foreground mb-4">{course.description}</p>
        )}

        {/* Progress Bar for desktop view */}
        <div className="hidden lg:block space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <BookOpen className="h-4 w-4" />
              <span>{progress.completedLessons} de {progress.totalLessons} aulas concluídas</span>
            </div>
            <span className="font-medium text-primary">{progress.percentage}%</span>
          </div>
          <Progress value={progress.percentage} className="h-2" />
        </div>
      </div>
    </div>
  );
}
