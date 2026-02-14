import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface MemberBanner {
  id: string;
  title: string;
  image_url: string;
  link_url: string | null;
  display_order: number;
  is_active: boolean;
  image_position?: string;
}

export interface CoursePhase {
  id: string;
  title: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Course {
  id: string;
  title: string;
  description: string | null;
  cover_image: string | null;
  is_active: boolean;
  is_free: boolean;
  display_order: number;
  phase_id: string | null;
}

export interface PhaseWithCourses {
  phase: CoursePhase;
  courses: Course[];
}

export function useMemberArea() {
  const [banners, setBanners] = useState<MemberBanner[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [phases, setPhases] = useState<CoursePhase[]>([]);
  const [phasesWithCourses, setPhasesWithCourses] = useState<PhaseWithCourses[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchBanners = async () => {
    const { data, error } = await supabase
      .from('member_banners')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Error fetching banners:', error);
      return;
    }

    setBanners(data || []);
  };

  const fetchPhases = async () => {
    const { data, error } = await supabase
      .from('course_phases')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Error fetching phases:', error);
      return;
    }

    setPhases(data || []);
    return data || [];
  };

  const fetchCourses = async () => {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Error fetching courses:', error);
      return;
    }

    setCourses(data || []);
    return data || [];
  };

  const fetchAll = async () => {
    setLoading(true);
    const [, phasesData, coursesData] = await Promise.all([
      fetchBanners(),
      fetchPhases(),
      fetchCourses()
    ]);

    // Group courses by phase
    if (phasesData && coursesData) {
      const grouped: PhaseWithCourses[] = phasesData.map(phase => ({
        phase,
        courses: coursesData.filter(c => c.phase_id === phase.id)
      }));
      setPhasesWithCourses(grouped);
    }

    setLoading(false);
  };

  // Banner CRUD
  const createBanner = async (banner: Omit<MemberBanner, 'id'>) => {
    const { data, error } = await supabase
      .from('member_banners')
      .insert(banner)
      .select()
      .single();

    if (error) {
      toast({ title: 'Erro', description: 'Erro ao criar banner', variant: 'destructive' });
      return null;
    }

    toast({ title: 'Sucesso', description: 'Banner criado!' });
    await fetchBanners();
    return data;
  };

  const updateBanner = async (id: string, updates: Partial<MemberBanner>) => {
    const { error } = await supabase.from('member_banners').update(updates).eq('id', id);
    if (error) {
      toast({ title: 'Erro', description: 'Erro ao atualizar banner', variant: 'destructive' });
      return false;
    }
    toast({ title: 'Sucesso', description: 'Banner atualizado!' });
    await fetchBanners();
    return true;
  };

  const deleteBanner = async (id: string) => {
    const { error } = await supabase.from('member_banners').delete().eq('id', id);
    if (error) {
      toast({ title: 'Erro', description: 'Erro ao excluir banner', variant: 'destructive' });
      return false;
    }
    toast({ title: 'Sucesso', description: 'Banner excluído!' });
    await fetchBanners();
    return true;
  };

  // Phase CRUD
  const createPhase = async (title: string) => {
    const maxOrder = phases.length > 0 ? Math.max(...phases.map(p => p.display_order)) : 0;
    const { data, error } = await supabase
      .from('course_phases')
      .insert({ title, display_order: maxOrder + 1 })
      .select()
      .single();

    if (error) {
      toast({ title: 'Erro', description: 'Erro ao criar fase', variant: 'destructive' });
      return null;
    }
    toast({ title: 'Sucesso', description: 'Fase criada!' });
    await fetchAll();
    return data;
  };

  const updatePhase = async (id: string, updates: Partial<CoursePhase>) => {
    const { error } = await supabase.from('course_phases').update(updates).eq('id', id);
    if (error) {
      toast({ title: 'Erro', description: 'Erro ao atualizar fase', variant: 'destructive' });
      return false;
    }
    toast({ title: 'Sucesso', description: 'Fase atualizada!' });
    await fetchAll();
    return true;
  };

  const deletePhase = async (id: string) => {
    // First unlink courses from this phase
    await supabase.from('courses').update({ phase_id: null }).eq('phase_id', id);
    const { error } = await supabase.from('course_phases').delete().eq('id', id);
    if (error) {
      toast({ title: 'Erro', description: 'Erro ao excluir fase', variant: 'destructive' });
      return false;
    }
    toast({ title: 'Sucesso', description: 'Fase excluída!' });
    await fetchAll();
    return true;
  };

  const fetchAllPhasesAdmin = async () => {
    const { data, error } = await supabase
      .from('course_phases')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) {
      console.error('Error fetching all phases:', error);
      return [];
    }
    return data || [];
  };

  // Course CRUD
  const createCourse = async (course: Omit<Course, 'id'>) => {
    const { data, error } = await supabase.from('courses').insert(course).select().single();
    if (error) {
      toast({ title: 'Erro', description: 'Erro ao criar curso', variant: 'destructive' });
      return null;
    }
    toast({ title: 'Sucesso', description: 'Curso criado!' });
    await fetchAll();
    return data;
  };

  const updateCourse = async (id: string, updates: Partial<Course>) => {
    const { error } = await supabase.from('courses').update(updates).eq('id', id);
    if (error) {
      toast({ title: 'Erro', description: 'Erro ao atualizar curso', variant: 'destructive' });
      return false;
    }
    toast({ title: 'Sucesso', description: 'Curso atualizado!' });
    return true;
  };

  const deleteCourse = async (id: string) => {
    const { error } = await supabase.from('courses').delete().eq('id', id);
    if (error) {
      toast({ title: 'Erro', description: 'Erro ao excluir curso', variant: 'destructive' });
      return false;
    }
    toast({ title: 'Sucesso', description: 'Curso excluído!' });
    await fetchAll();
    return true;
  };

  const fetchAllBannersAdmin = async () => {
    const { data, error } = await supabase
      .from('member_banners')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) {
      console.error('Error fetching all banners:', error);
      return [];
    }
    return data || [];
  };

  const fetchAllCoursesAdmin = async () => {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) {
      console.error('Error fetching all courses:', error);
      return [];
    }
    return data || [];
  };

  useEffect(() => {
    fetchAll();
  }, []);

  return {
    banners,
    courses,
    phases,
    phasesWithCourses,
    loading,
    refetch: fetchAll,
    createBanner,
    updateBanner,
    deleteBanner,
    createPhase,
    updatePhase,
    deletePhase,
    createCourse,
    updateCourse,
    deleteCourse,
    fetchAllBannersAdmin,
    fetchAllCoursesAdmin,
    fetchAllPhasesAdmin
  };
}
