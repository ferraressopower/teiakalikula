import { Progress } from '@/components/ui/progress';
import { CourseProgress } from '@/hooks/useCourseDetail';
import { BookOpen, Clock } from 'lucide-react';

interface CourseHeaderProps {
  course: {
    title: string;
    description: string | null;
    cover_image: string | null;
  };
  progress: CourseProgress;
}

export function CourseHeader({ course, progress }: CourseHeaderProps) {
  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      {/* Cover Image */}
      {course.cover_image && (
        <div className="relative h-48 lg:h-64">
          <img
            src={course.cover_image}
            alt={course.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <h1 className="text-2xl lg:text-3xl font-bold text-white">{course.title}</h1>
          </div>
        </div>
      )}

      {/* Course Info */}
      <div className="p-6">
        {!course.cover_image && (
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-4">{course.title}</h1>
        )}

        {course.description && (
          <p className="text-muted-foreground mb-6">{course.description}</p>
        )}

        {/* Progress Bar */}
        <div className="space-y-2">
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
