import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface HerbDiscovery {
  id: string;
  user_id: string;
  name_popular: string;
  name_scientific?: string;
  description: string;
  location: string;
  latitude?: number;
  longitude?: number;
  photos: string[];
  tags: string[];
  uses?: string;
  part_used?: string;
  validation_score: number;
  is_validated: boolean;
  created_at: string;
  updated_at: string;
  profiles?: {
    display_name: string;
    avatar_url?: string;
  };
}

export interface HerbValidation {
  id: string;
  discovery_id: string;
  user_id: string;
  is_positive: boolean;
  created_at: string;
}

export interface HerbComment {
  id: string;
  discovery_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  profiles?: {
    display_name: string;
    avatar_url?: string;
  };
}

export interface CreateDiscoveryData {
  name_popular: string;
  name_scientific?: string;
  description: string;
  location: string;
  latitude?: number;
  longitude?: number;
  photos: string[];
  tags: string[];
  uses?: string;
  part_used?: string;
}

export function useHerbDiscoveries() {
  const [discoveries, setDiscoveries] = useState<HerbDiscovery[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchDiscoveries = async () => {
    try {
      const { data, error } = await supabase
        .from('herb_discoveries')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Buscar perfis dos usuários separadamente
      const userIds = [...new Set(data?.map(d => d.user_id) || [])];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url')
        .in('user_id', userIds);

      const profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);
      
      const discoveriesWithProfiles = data?.map(discovery => ({
        ...discovery,
        profiles: profileMap.get(discovery.user_id)
      })) || [];

      setDiscoveries(discoveriesWithProfiles);
    } catch (error) {
      console.error('Error fetching herb discoveries:', error);
      toast.error('Erro ao carregar descobertas');
    } finally {
      setLoading(false);
    }
  };

  const createDiscovery = async (discoveryData: CreateDiscoveryData) => {
    if (!user?.id) {
      toast.error('Você precisa estar logado para criar uma descoberta');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('herb_discoveries')
        .insert({
          user_id: user.id,
          ...discoveryData
        })
        .select('*')
        .single();

      if (error) throw error;
      
      // Buscar perfil do usuário
      const { data: profile } = await supabase
        .from('profiles')
        .select('display_name, avatar_url')
        .eq('user_id', user.id)
        .single();

      const discoveryWithProfile = {
        ...data,
        profiles: profile
      };
      
      setDiscoveries(prev => [discoveryWithProfile, ...prev]);
      toast.success('Descoberta cadastrada com sucesso!');
      return data;
    } catch (error) {
      console.error('Error creating discovery:', error);
      toast.error('Erro ao cadastrar descoberta');
      throw error;
    }
  };

  const validateDiscovery = async (discoveryId: string, isPositive: boolean) => {
    if (!user?.id) {
      toast.error('Você precisa estar logado para validar');
      return;
    }

    try {
      const { error } = await supabase
        .from('herb_validations')
        .insert({
          discovery_id: discoveryId,
          user_id: user.id,
          is_positive: isPositive
        });

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          toast.error('Você já validou esta descoberta');
          return;
        }
        throw error;
      }

      toast.success(isPositive ? 'Validação positiva enviada!' : 'Validação negativa enviada!');
      
      // Atualizar a descoberta local
      setDiscoveries(prev => prev.map(d => 
        d.id === discoveryId 
          ? { 
              ...d, 
              validation_score: d.validation_score + (isPositive ? 1 : -1),
              is_validated: (d.validation_score + (isPositive ? 1 : -1)) >= 3
            }
          : d
      ));
      
    } catch (error) {
      console.error('Error validating discovery:', error);
      toast.error('Erro ao validar descoberta');
    }
  };

  const getDiscoveryComments = async (discoveryId: string): Promise<HerbComment[]> => {
    try {
      const { data, error } = await supabase
        .from('herb_discovery_comments')
        .select('*')
        .eq('discovery_id', discoveryId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      
      // Buscar perfis dos usuários separadamente
      const userIds = [...new Set(data?.map(c => c.user_id) || [])];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url')
        .in('user_id', userIds);

      const profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);
      
      const commentsWithProfiles = data?.map(comment => ({
        ...comment,
        profiles: profileMap.get(comment.user_id)
      })) || [];

      return commentsWithProfiles;
    } catch (error) {
      console.error('Error fetching comments:', error);
      return [];
    }
  };

  const addComment = async (discoveryId: string, content: string) => {
    if (!user?.id) {
      toast.error('Você precisa estar logado para comentar');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('herb_discovery_comments')
        .insert({
          discovery_id: discoveryId,
          user_id: user.id,
          content
        })
        .select('*')
        .single();

      if (error) throw error;
      
      // Buscar perfil do usuário
      const { data: profile } = await supabase
        .from('profiles')
        .select('display_name, avatar_url')
        .eq('user_id', user.id)
        .single();

      const commentWithProfile = {
        ...data,
        profiles: profile
      };
      
      toast.success('Comentário adicionado!');
      return data;
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Erro ao adicionar comentário');
      throw error;
    }
  };

  const getUserValidation = async (discoveryId: string): Promise<HerbValidation | null> => {
    if (!user?.id) return null;

    try {
      const { data, error } = await supabase
        .from('herb_validations')
        .select('*')
        .eq('discovery_id', discoveryId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching user validation:', error);
      return null;
    }
  };

  const deleteDiscovery = async (discoveryId: string) => {
    if (!user?.id) {
      toast.error('Você precisa estar logado');
      return;
    }

    try {
      const { error } = await supabase
        .from('herb_discoveries')
        .delete()
        .eq('id', discoveryId);

      if (error) throw error;
      
      setDiscoveries(prev => prev.filter(d => d.id !== discoveryId));
      toast.success('Descoberta excluída com sucesso!');
    } catch (error) {
      console.error('Error deleting discovery:', error);
      toast.error('Erro ao excluir descoberta');
    }
  };

  useEffect(() => {
    fetchDiscoveries();

    // Configurar realtime para atualizações automáticas
    const channel = supabase
      .channel('herb_discoveries_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'herb_discoveries' },
        () => fetchDiscoveries()
      )
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'herb_validations' },
        () => fetchDiscoveries()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return {
    discoveries,
    loading,
    createDiscovery,
    validateDiscovery,
    getDiscoveryComments,
    addComment,
    getUserValidation,
    deleteDiscovery,
    refreshDiscoveries: fetchDiscoveries
  };
}