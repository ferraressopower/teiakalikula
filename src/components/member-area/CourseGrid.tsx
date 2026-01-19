import { useMemo } from 'react';
import { Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUserPermissions } from '@/hooks/useUserPermissions';
import { useCoursesProgress } from '@/hooks/useCoursesProgress';
import { CourseCard } from './CourseCard';
import { Course } from '@/hooks/useMemberArea';

interface CourseGridProps {
  courses: Course[];
  onEditClick?: () => void;
}

export function CourseGrid({ courses, onEditClick }: CourseGridProps) {
  const { permissions } = useUserPermissions();
  
  // Extract course IDs for progress fetching
  const courseIds = useMemo(() => courses.map(c => c.id), [courses]);
  const { progressMap } = useCoursesProgress(courseIds);

  if (courses.length === 0) {
    return (
      <div className="relative py-12 text-center">
        <p className="text-muted-foreground">Nenhum curso disponível no momento</p>
        {permissions.isAdmin && onEditClick && (
          <Button
            size="sm"
            variant="outline"
            className="mt-4"
            onClick={onEditClick}
          >
            <Pencil className="h-4 w-4 mr-2" />
            Adicionar Cursos
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl md:text-2xl font-bold text-foreground">
          Cursos Disponíveis
        </h2>
        {permissions.isAdmin && onEditClick && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onEditClick}
          >
            <Pencil className="h-4 w-4 mr-2" />
            Gerenciar
          </Button>
        )}
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
        {courses.map((course) => (
          <CourseCard 
            key={course.id} 
            course={course} 
            progress={progressMap[course.id]}
          />
        ))}
      </div>
    </div>
  );
}
