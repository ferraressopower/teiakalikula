import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface CourseProgress {
  completed: number;
  total: number;
  percentage: number;
}

export type CoursesProgressMap = Record<string, CourseProgress>;

export function useCoursesProgress(courseIds: string[]) {
  const { user } = useAuth();
  const [progressMap, setProgressMap] = useState<CoursesProgressMap>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || courseIds.length === 0) {
      setLoading(false);
      return;
    }

    const fetchProgress = async () => {
      try {
        // Fetch all lessons grouped by course
        const { data: lessons, error: lessonsError } = await supabase
          .from('course_lessons')
          .select(`
            id,
            course_modules!inner (
              course_id,
              is_active
            )
          `)
          .eq('is_active', true)
          .eq('course_modules.is_active', true);

        if (lessonsError) throw lessonsError;

        // Fetch user's completed lessons
        const { data: completedLessons, error: progressError } = await supabase
          .from('lesson_progress')
          .select('lesson_id')
          .eq('user_id', user.id)
          .eq('completed', true);

        if (progressError) throw progressError;

        // Create set of completed lesson IDs for fast lookup
        const completedSet = new Set(completedLessons?.map(p => p.lesson_id) || []);

        // Group lessons by course and calculate progress
        const courseProgressMap: CoursesProgressMap = {};

        // Initialize all requested courses
        courseIds.forEach(courseId => {
          courseProgressMap[courseId] = { completed: 0, total: 0, percentage: 0 };
        });

        // Count lessons per course
        lessons?.forEach(lesson => {
          const courseId = (lesson.course_modules as any)?.course_id;
          if (courseId && courseProgressMap[courseId] !== undefined) {
            courseProgressMap[courseId].total++;
            if (completedSet.has(lesson.id)) {
              courseProgressMap[courseId].completed++;
            }
          }
        });

        // Calculate percentages
        Object.keys(courseProgressMap).forEach(courseId => {
          const progress = courseProgressMap[courseId];
          if (progress.total > 0) {
            progress.percentage = Math.round((progress.completed / progress.total) * 100);
          }
        });

        setProgressMap(courseProgressMap);
      } catch (error) {
        console.error('Error fetching courses progress:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProgress();
  }, [user, courseIds.join(',')]);

  return { progressMap, loading };
}
