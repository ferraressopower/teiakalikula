import { useMemo } from 'react';
import { Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUserPermissions } from '@/hooks/useUserPermissions';
import { useCoursesProgress } from '@/hooks/useCoursesProgress';
import { CourseCard } from './CourseCard';
import { Course } from '@/hooks/useMemberArea';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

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
      
      <div className="relative px-12">
        <Carousel
          opts={{
            align: "start",
            loop: courses.length > 4,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-2 md:-ml-4">
            {courses.map((course) => (
              <CarouselItem 
                key={course.id} 
                className="pl-2 md:pl-4 basis-full sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
              >
                <CourseCard 
                  course={course} 
                  progress={progressMap[course.id]}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="-left-10" />
          <CarouselNext className="-right-10" />
        </Carousel>
      </div>
    </div>
  );
}
