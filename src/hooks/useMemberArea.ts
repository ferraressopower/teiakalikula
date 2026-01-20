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

export interface Course {
  id: string;
  title: string;
  description: string | null;
  cover_image: string | null;
  is_active: boolean;
  is_free: boolean;
  display_order: number;
}

export function useMemberArea() {
  const [banners, setBanners] = useState<MemberBanner[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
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
  };

  const fetchAll = async () => {
    setLoading(true);
    await Promise.all([fetchBanners(), fetchCourses()]);
    setLoading(false);
  };

  // Admin functions
  const createBanner = async (banner: Omit<MemberBanner, 'id'>) => {
    const { data, error } = await supabase
      .from('member_banners')
      .insert(banner)
      .select()
      .single();

    if (error) {
      toast({
        title: 'Erro',
        description: 'Erro ao criar banner',
        variant: 'destructive'
      });
      return null;
    }

    toast({ title: 'Sucesso', description: 'Banner criado!' });
    await fetchBanners();
    return data;
  };

  const updateBanner = async (id: string, updates: Partial<MemberBanner>) => {
    const { error } = await supabase
      .from('member_banners')
      .update(updates)
      .eq('id', id);

    if (error) {
      toast({
        title: 'Erro',
        description: 'Erro ao atualizar banner',
        variant: 'destructive'
      });
      return false;
    }

    toast({ title: 'Sucesso', description: 'Banner atualizado!' });
    await fetchBanners();
    return true;
  };

  const deleteBanner = async (id: string) => {
    const { error } = await supabase
      .from('member_banners')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: 'Erro',
        description: 'Erro ao excluir banner',
        variant: 'destructive'
      });
      return false;
    }

    toast({ title: 'Sucesso', description: 'Banner excluído!' });
    await fetchBanners();
    return true;
  };

  const createCourse = async (course: Omit<Course, 'id'>) => {
    const { data, error } = await supabase
      .from('courses')
      .insert(course)
      .select()
      .single();

    if (error) {
      toast({
        title: 'Erro',
        description: 'Erro ao criar curso',
        variant: 'destructive'
      });
      return null;
    }

    toast({ title: 'Sucesso', description: 'Curso criado!' });
    await fetchCourses();
    return data;
  };

  const updateCourse = async (id: string, updates: Partial<Course>) => {
    const { error } = await supabase
      .from('courses')
      .update(updates)
      .eq('id', id);

    if (error) {
      toast({
        title: 'Erro',
        description: 'Erro ao atualizar curso',
        variant: 'destructive'
      });
      return false;
    }

    toast({ title: 'Sucesso', description: 'Curso atualizado!' });
    await fetchCourses();
    return true;
  };

  const deleteCourse = async (id: string) => {
    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: 'Erro',
        description: 'Erro ao excluir curso',
        variant: 'destructive'
      });
      return false;
    }

    toast({ title: 'Sucesso', description: 'Curso excluído!' });
    await fetchCourses();
    return true;
  };

  // Fetch all banners (including inactive) for admin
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

  // Fetch all courses (including inactive) for admin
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
    loading,
    refetch: fetchAll,
    createBanner,
    updateBanner,
    deleteBanner,
    createCourse,
    updateCourse,
    deleteCourse,
    fetchAllBannersAdmin,
    fetchAllCoursesAdmin
  };
}
