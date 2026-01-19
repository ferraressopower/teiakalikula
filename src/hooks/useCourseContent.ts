import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface ModuleFormData {
  title: string;
  description: string;
  display_order: number;
  is_active: boolean;
}

export interface LessonFormData {
  title: string;
  description: string;
  video_url: string;
  content: string;
  duration_minutes: number | null;
  display_order: number;
  is_active: boolean;
  is_free: boolean;
}

export function useCourseContent(courseId: string | undefined) {
  const [loading, setLoading] = useState(false);

  // Create module
  const createModule = async (data: ModuleFormData) => {
    if (!courseId) return null;
    setLoading(true);

    const { data: module, error } = await supabase
      .from('course_modules')
      .insert({
        course_id: courseId,
        title: data.title,
        description: data.description || null,
        display_order: data.display_order,
        is_active: data.is_active
      })
      .select()
      .single();

    setLoading(false);

    if (error) {
      console.error('Error creating module:', error);
      toast({ title: 'Erro', description: 'Não foi possível criar o módulo.', variant: 'destructive' });
      return null;
    }

    toast({ title: 'Sucesso', description: 'Módulo criado com sucesso!' });
    return module;
  };

  // Update module
  const updateModule = async (moduleId: string, data: Partial<ModuleFormData>) => {
    setLoading(true);

    const { error } = await supabase
      .from('course_modules')
      .update({
        title: data.title,
        description: data.description || null,
        display_order: data.display_order,
        is_active: data.is_active,
        updated_at: new Date().toISOString()
      })
      .eq('id', moduleId);

    setLoading(false);

    if (error) {
      console.error('Error updating module:', error);
      toast({ title: 'Erro', description: 'Não foi possível atualizar o módulo.', variant: 'destructive' });
      return false;
    }

    toast({ title: 'Sucesso', description: 'Módulo atualizado!' });
    return true;
  };

  // Delete module
  const deleteModule = async (moduleId: string) => {
    setLoading(true);

    // First delete all lessons in this module
    await supabase.from('course_lessons').delete().eq('module_id', moduleId);

    const { error } = await supabase
      .from('course_modules')
      .delete()
      .eq('id', moduleId);

    setLoading(false);

    if (error) {
      console.error('Error deleting module:', error);
      toast({ title: 'Erro', description: 'Não foi possível excluir o módulo.', variant: 'destructive' });
      return false;
    }

    toast({ title: 'Sucesso', description: 'Módulo excluído!' });
    return true;
  };

  // Create lesson
  const createLesson = async (moduleId: string, data: LessonFormData) => {
    setLoading(true);

    const { data: lesson, error } = await supabase
      .from('course_lessons')
      .insert({
        module_id: moduleId,
        title: data.title,
        description: data.description || null,
        video_url: data.video_url || null,
        content: data.content || null,
        duration_minutes: data.duration_minutes,
        display_order: data.display_order,
        is_active: data.is_active,
        is_free: data.is_free
      })
      .select()
      .single();

    setLoading(false);

    if (error) {
      console.error('Error creating lesson:', error);
      toast({ title: 'Erro', description: 'Não foi possível criar a aula.', variant: 'destructive' });
      return null;
    }

    toast({ title: 'Sucesso', description: 'Aula criada com sucesso!' });
    return lesson;
  };

  // Update lesson
  const updateLesson = async (lessonId: string, data: Partial<LessonFormData>) => {
    setLoading(true);

    const { error } = await supabase
      .from('course_lessons')
      .update({
        title: data.title,
        description: data.description || null,
        video_url: data.video_url || null,
        content: data.content || null,
        duration_minutes: data.duration_minutes,
        display_order: data.display_order,
        is_active: data.is_active,
        is_free: data.is_free,
        updated_at: new Date().toISOString()
      })
      .eq('id', lessonId);

    setLoading(false);

    if (error) {
      console.error('Error updating lesson:', error);
      toast({ title: 'Erro', description: 'Não foi possível atualizar a aula.', variant: 'destructive' });
      return false;
    }

    toast({ title: 'Sucesso', description: 'Aula atualizada!' });
    return true;
  };

  // Delete lesson
  const deleteLesson = async (lessonId: string) => {
    setLoading(true);

    // First delete related progress
    await supabase.from('lesson_progress').delete().eq('lesson_id', lessonId);
    
    // Get all comment IDs for this lesson
    const { data: comments } = await supabase
      .from('lesson_comments')
      .select('id')
      .eq('lesson_id', lessonId);
    
    if (comments && comments.length > 0) {
      const commentIds = comments.map(c => c.id);
      // Delete likes for those comments
      await supabase.from('lesson_comment_likes').delete().in('comment_id', commentIds);
    }
    
    // Delete comments
    await supabase.from('lesson_comments').delete().eq('lesson_id', lessonId);

    const { error } = await supabase
      .from('course_lessons')
      .delete()
      .eq('id', lessonId);

    setLoading(false);

    if (error) {
      console.error('Error deleting lesson:', error);
      toast({ title: 'Erro', description: 'Não foi possível excluir a aula.', variant: 'destructive' });
      return false;
    }

    toast({ title: 'Sucesso', description: 'Aula excluída!' });
    return true;
  };

  // Reorder modules
  const reorderModules = async (moduleIds: string[]) => {
    setLoading(true);

    const updates = moduleIds.map((id, index) => ({
      id,
      display_order: index + 1,
      updated_at: new Date().toISOString()
    }));

    for (const update of updates) {
      await supabase
        .from('course_modules')
        .update({ display_order: update.display_order, updated_at: update.updated_at })
        .eq('id', update.id);
    }

    setLoading(false);
    return true;
  };

  // Reorder lessons within a module
  const reorderLessons = async (lessonIds: string[]) => {
    setLoading(true);

    for (let i = 0; i < lessonIds.length; i++) {
      await supabase
        .from('course_lessons')
        .update({ display_order: i + 1, updated_at: new Date().toISOString() })
        .eq('id', lessonIds[i]);
    }

    setLoading(false);
    return true;
  };

  // Fetch all modules with lessons for admin (including inactive)
  const fetchAllModulesWithLessons = async () => {
    if (!courseId) return [];

    const { data: modules, error } = await supabase
      .from('course_modules')
      .select('*')
      .eq('course_id', courseId)
      .order('display_order');

    if (error) {
      console.error('Error fetching modules:', error);
      return [];
    }

    const modulesWithLessons = await Promise.all(
      modules.map(async (module) => {
        const { data: lessons } = await supabase
          .from('course_lessons')
          .select('*')
          .eq('module_id', module.id)
          .order('display_order');

        return {
          ...module,
          lessons: lessons || []
        };
      })
    );

    return modulesWithLessons;
  };

  return {
    loading,
    createModule,
    updateModule,
    deleteModule,
    createLesson,
    updateLesson,
    deleteLesson,
    reorderModules,
    reorderLessons,
    fetchAllModulesWithLessons
  };
}
