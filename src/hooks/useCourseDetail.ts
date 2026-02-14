import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  display_order: number;
  lessons: CourseLesson[];
}

export interface CourseLesson {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  video_url: string | null;
  content: string | null;
  duration_minutes: number | null;
  display_order: number;
  is_free: boolean;
  completed?: boolean;
  progress_percent?: number;
}

export interface LessonComment {
  id: string;
  lesson_id: string;
  user_id: string;
  parent_id: string | null;
  content: string;
  likes_count: number;
  replies_count: number;
  created_at: string;
  user?: {
    display_name: string;
    avatar_url: string | null;
  };
  isLiked?: boolean;
  replies?: LessonComment[];
}

export interface CourseProgress {
  completedLessons: number;
  totalLessons: number;
  percentage: number;
}

export function useCourseDetail(courseId: string | undefined) {
  const { user } = useAuth();
  const [course, setCourse] = useState<any>(null);
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [currentLesson, setCurrentLesson] = useState<CourseLesson | null>(null);
  const [comments, setComments] = useState<LessonComment[]>([]);
  const [progress, setProgress] = useState<CourseProgress>({ completedLessons: 0, totalLessons: 0, percentage: 0 });
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);

  // Fetch course details
  const fetchCourse = async () => {
    if (!courseId) return;

    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('id', courseId)
      .single();

    if (error) {
      console.error('Error fetching course:', error);
      return;
    }

    setCourse(data);
  };

  // Fetch modules and lessons
  const fetchModulesAndLessons = async () => {
    if (!courseId) return;

    const { data: modulesData, error: modulesError } = await supabase
      .from('course_modules')
      .select('*')
      .eq('course_id', courseId)
      .eq('is_active', true)
      .order('display_order');

    if (modulesError) {
      console.error('Error fetching modules:', modulesError);
      return;
    }

    // Fetch lessons for each module
    const modulesWithLessons: CourseModule[] = await Promise.all(
      modulesData.map(async (module) => {
        const { data: lessonsData } = await supabase
          .from('course_lessons')
          .select('*')
          .eq('module_id', module.id)
          .eq('is_active', true)
          .order('display_order');

        // Fetch user progress for each lesson
        let lessonsWithProgress = lessonsData || [];
        if (user) {
          const lessonIds = lessonsWithProgress.map(l => l.id);
          const { data: progressData } = await supabase
            .from('lesson_progress')
            .select('lesson_id, completed, progress_percent')
            .eq('user_id', user.id)
            .in('lesson_id', lessonIds);

          lessonsWithProgress = lessonsWithProgress.map(lesson => {
            const lessonProgress = progressData?.find(p => p.lesson_id === lesson.id);
            return {
              ...lesson,
              completed: lessonProgress?.completed || false,
              progress_percent: lessonProgress?.progress_percent || 0
            };
          });
        }

        return {
          ...module,
          lessons: lessonsWithProgress
        };
      })
    );

    setModules(modulesWithLessons);

    // Calculate progress
    const allLessons = modulesWithLessons.flatMap(m => m.lessons);
    const completedLessons = allLessons.filter(l => l.completed).length;
    setProgress({
      completedLessons,
      totalLessons: allLessons.length,
      percentage: allLessons.length > 0 ? Math.round((completedLessons / allLessons.length) * 100) : 0
    });

    // Set first lesson as current if none selected
    if (allLessons.length > 0 && !currentLesson) {
      setCurrentLesson(allLessons[0]);
    }
  };

  // Fetch comments for current lesson
  const fetchComments = async () => {
    if (!currentLesson) return;

    setCommentsLoading(true);

    const { data, error } = await supabase
      .from('lesson_comments')
      .select('*')
      .eq('lesson_id', currentLesson.id)
      .is('parent_id', null)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching comments:', error);
      setCommentsLoading(false);
      return;
    }

    // Fetch user profiles and likes for comments
    const commentsWithUsers: LessonComment[] = await Promise.all(
      (data || []).map(async (comment) => {
        const { data: profile } = await supabase
          .from('profiles')
          .select('display_name, avatar_url')
          .eq('user_id', comment.user_id)
          .single();

        // Check if current user liked this comment
        let isLiked = false;
        if (user) {
          const { data: likeData } = await supabase
            .from('lesson_comment_likes')
            .select('id')
            .eq('comment_id', comment.id)
            .eq('user_id', user.id)
            .single();
          isLiked = !!likeData;
        }

        // Fetch replies
        const { data: repliesData } = await supabase
          .from('lesson_comments')
          .select('*')
          .eq('parent_id', comment.id)
          .order('created_at');

        const repliesWithUsers = await Promise.all(
          (repliesData || []).map(async (reply) => {
            const { data: replyProfile } = await supabase
              .from('profiles')
              .select('display_name, avatar_url')
              .eq('user_id', reply.user_id)
              .single();

            return {
              ...reply,
              user: replyProfile || { display_name: 'Usuário', avatar_url: null }
            };
          })
        );

        return {
          ...comment,
          user: profile || { display_name: 'Usuário', avatar_url: null },
          isLiked,
          replies: repliesWithUsers
        };
      })
    );

    setComments(commentsWithUsers);
    setCommentsLoading(false);
  };

  // Mark lesson as completed
  const markLessonComplete = async (lessonId: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('lesson_progress')
      .upsert({
        user_id: user.id,
        lesson_id: lessonId,
        completed: true,
        progress_percent: 100,
        completed_at: new Date().toISOString()
      }, { onConflict: 'user_id,lesson_id' });

    if (error) {
      console.error('Error marking lesson complete:', error);
      return;
    }

    // Refresh modules to update progress
    await fetchModulesAndLessons();
    toast({ title: 'Aula concluída!', description: 'Seu progresso foi salvo.' });
  };

  // Add comment
  const addComment = async (content: string, parentId?: string) => {
    if (!user || !currentLesson) return false;

    const { error } = await supabase
      .from('lesson_comments')
      .insert({
        lesson_id: currentLesson.id,
        user_id: user.id,
        content,
        parent_id: parentId || null
      });

    if (error) {
      console.error('Error adding comment:', error);
      toast({ title: 'Erro', description: 'Não foi possível adicionar o comentário.', variant: 'destructive' });
      return false;
    }

    await fetchComments();
    return true;
  };

  // Toggle comment like
  const toggleCommentLike = async (commentId: string) => {
    if (!user) return;

    const { data: existingLike } = await supabase
      .from('lesson_comment_likes')
      .select('id')
      .eq('comment_id', commentId)
      .eq('user_id', user.id)
      .single();

    if (existingLike) {
      await supabase
        .from('lesson_comment_likes')
        .delete()
        .eq('id', existingLike.id);

      await supabase
        .from('lesson_comments')
        .update({ likes_count: Math.max(0, (comments.find(c => c.id === commentId)?.likes_count || 1) - 1) })
        .eq('id', commentId);
    } else {
      await supabase
        .from('lesson_comment_likes')
        .insert({ comment_id: commentId, user_id: user.id });

      await supabase
        .from('lesson_comments')
        .update({ likes_count: (comments.find(c => c.id === commentId)?.likes_count || 0) + 1 })
        .eq('id', commentId);
    }

    await fetchComments();
  };

  // Navigate to next/previous lesson
  const navigateLesson = (direction: 'next' | 'prev') => {
    const allLessons = modules.flatMap(m => m.lessons);
    const currentIndex = allLessons.findIndex(l => l.id === currentLesson?.id);

    if (direction === 'next' && currentIndex < allLessons.length - 1) {
      setCurrentLesson(allLessons[currentIndex + 1]);
    } else if (direction === 'prev' && currentIndex > 0) {
      setCurrentLesson(allLessons[currentIndex - 1]);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      const isInitialLoad = !course && modules.length === 0;
      if (isInitialLoad) {
        setLoading(true);
      }
      await fetchCourse();
      await fetchModulesAndLessons();
      setLoading(false);
    };

    if (courseId) {
      loadData();
    }
  }, [courseId, user]);

  useEffect(() => {
    if (currentLesson) {
      fetchComments();
    }
  }, [currentLesson]);

  return {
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
    navigateLesson,
    refetchComments: fetchComments,
    refetchModules: fetchModulesAndLessons
  };
}
