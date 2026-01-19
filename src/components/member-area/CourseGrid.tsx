import { useMemo, useState, useEffect, useRef } from 'react';
import { Pencil, ChevronLeft, ChevronRight } from 'lucide-react';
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
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardsPerPage, setCardsPerPage] = useState(4);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Extract course IDs for progress fetching
  const courseIds = useMemo(() => courses.map(c => c.id), [courses]);
  const { progressMap } = useCoursesProgress(courseIds);

  // Update cards per page based on screen size
  useEffect(() => {
    const updateCardsPerPage = () => {
      if (window.innerWidth < 640) {
        setCardsPerPage(1);
      } else if (window.innerWidth < 1024) {
        setCardsPerPage(2);
      } else if (window.innerWidth < 1280) {
        setCardsPerPage(3);
      } else {
        setCardsPerPage(4);
      }
    };

    updateCardsPerPage();
    window.addEventListener('resize', updateCardsPerPage);
    return () => window.removeEventListener('resize', updateCardsPerPage);
  }, []);

  // Reset index when courses or cardsPerPage change
  useEffect(() => {
    setCurrentIndex(0);
  }, [courses.length, cardsPerPage]);

  const maxIndex = Math.max(0, courses.length - cardsPerPage);
  const showArrows = courses.length > cardsPerPage;

  const goNext = () => setCurrentIndex(prev => Math.min(prev + 1, maxIndex));
  const goPrev = () => setCurrentIndex(prev => Math.max(prev - 1, 0));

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

  // Calculate card width percentage based on cards per page
  const cardWidthPercent = 100 / cardsPerPage;
  const gapPercent = 1.5; // gap between cards as percentage
  const translateX = currentIndex * (cardWidthPercent + gapPercent);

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
      
      <div className="relative group" ref={containerRef}>
        {/* Left Arrow */}
        {showArrows && currentIndex > 0 && (
          <Button
            variant="outline"
            size="icon"
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200 -ml-4 shadow-lg"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
        )}

        {/* Carousel Container */}
        <div className="overflow-hidden px-1">
          <div 
            className="flex transition-transform duration-300 ease-out"
            style={{ 
              transform: `translateX(-${translateX}%)`,
              gap: `${gapPercent}%`
            }}
          >
            {courses.map((course) => (
              <div 
                key={course.id} 
                className="flex-shrink-0"
                style={{ width: `${cardWidthPercent - gapPercent}%` }}
              >
                <CourseCard 
                  course={course} 
                  progress={progressMap[course.id]}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right Arrow */}
        {showArrows && currentIndex < maxIndex && (
          <Button
            variant="outline"
            size="icon"
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200 -mr-4 shadow-lg"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        )}
      </div>
    </div>
  );
}
