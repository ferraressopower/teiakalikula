import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface HerbTribe {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  member_count?: number;
  is_member?: boolean;
  profiles?: {
    display_name: string;
    avatar_url?: string;
  };
}

export interface CreateTribeData {
  name: string;
  description?: string;
  icon?: string;
}

export function useHerbTribes() {
  const [tribes, setTribes] = useState<HerbTribe[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchTribes = async () => {
    try {
      const { data, error } = await supabase
        .from('herb_tribes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Buscar perfis dos criadores separadamente
      const creatorIds = [...new Set(data?.map(t => t.created_by) || [])];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url')
        .in('user_id', creatorIds);

      const profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);

      // Para cada tribo, buscar contagem de membros e verificar se o usuário atual é membro
      const tribesWithDetails = await Promise.all(
        (data || []).map(async (tribe) => {
          // Contar membros
          const { count: memberCount } = await supabase
            .from('herb_tribe_members')
            .select('*', { count: 'exact', head: true })
            .eq('tribe_id', tribe.id);

          // Verificar se o usuário atual é membro
          let isMember = false;
          if (user?.id) {
            const { data: membership } = await supabase
              .from('herb_tribe_members')
              .select('id')
              .eq('tribe_id', tribe.id)
              .eq('user_id', user.id)
              .maybeSingle();
            
            isMember = !!membership;
          }

          return {
            ...tribe,
            member_count: memberCount || 0,
            is_member: isMember,
            profiles: profileMap.get(tribe.created_by)
          };
        })
      );

      setTribes(tribesWithDetails);
    } catch (error) {
      console.error('Error fetching herb tribes:', error);
      toast.error('Erro ao carregar tribos');
    } finally {
      setLoading(false);
    }
  };

  const createTribe = async (tribeData: CreateTribeData) => {
    if (!user?.id) {
      toast.error('Você precisa estar logado para criar uma tribo');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('herb_tribes')
        .insert({
          created_by: user.id,
          ...tribeData
        })
        .select('*')
        .single();

      if (error) throw error;
      
      // Automaticamente se juntar à tribo criada
      await joinTribe(data.id);
      
      toast.success('Tribo criada com sucesso!');
      return data;
    } catch (error) {
      console.error('Error creating tribe:', error);
      toast.error('Erro ao criar tribo');
      throw error;
    }
  };

  const joinTribe = async (tribeId: string) => {
    if (!user?.id) {
      toast.error('Você precisa estar logado para se juntar a uma tribo');
      return;
    }

    try {
      const { error } = await supabase
        .from('herb_tribe_members')
        .insert({
          tribe_id: tribeId,
          user_id: user.id
        });

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          toast.error('Você já é membro desta tribo');
          return;
        }
        throw error;
      }

      toast.success('Você se juntou à tribo!');
      
      // Atualizar estado local
      setTribes(prev => prev.map(tribe => 
        tribe.id === tribeId 
          ? { 
              ...tribe, 
              is_member: true,
              member_count: (tribe.member_count || 0) + 1
            }
          : tribe
      ));
      
    } catch (error) {
      console.error('Error joining tribe:', error);
      toast.error('Erro ao se juntar à tribo');
    }
  };

  const leaveTribe = async (tribeId: string) => {
    if (!user?.id) return;

    try {
      const { error } = await supabase
        .from('herb_tribe_members')
        .delete()
        .eq('tribe_id', tribeId)
        .eq('user_id', user.id);

      if (error) throw error;
      
      toast.success('Você saiu da tribo');
      
      // Atualizar estado local
      setTribes(prev => prev.map(tribe => 
        tribe.id === tribeId 
          ? { 
              ...tribe, 
              is_member: false,
              member_count: Math.max(0, (tribe.member_count || 1) - 1)
            }
          : tribe
      ));
      
    } catch (error) {
      console.error('Error leaving tribe:', error);
      toast.error('Erro ao sair da tribo');
    }
  };

  const getDefaultTribes = () => [
    {
      name: 'Ervas do Cerrado',
      description: 'Plantas medicinais nativas do cerrado brasileiro',
      icon: '🌾'
    },
    {
      name: 'Banhos e Defumações',
      description: 'Tradições de limpeza energética com ervas',
      icon: '🔥'
    },
    {
      name: 'Culinária Medicinal',
      description: 'Ervas e temperos que curam através da alimentação',
      icon: '🍃'
    },
    {
      name: 'Medicina Popular',
      description: 'Saberes tradicionais de cura com plantas',
      icon: '🌿'
    }
  ];

  const initializeDefaultTribes = async () => {
    if (!user?.id) return;

    const defaultTribes = getDefaultTribes();
    
    for (const tribe of defaultTribes) {
      try {
        await createTribe(tribe);
      } catch (error) {
        // Ignorar erros de tribos que já existem
        console.log('Tribe may already exist:', tribe.name);
      }
    }
  };

  useEffect(() => {
    fetchTribes();

    // Configurar realtime para atualizações automáticas
    const channel = supabase
      .channel('herb_tribes_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'herb_tribes' },
        () => fetchTribes()
      )
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'herb_tribe_members' },
        () => fetchTribes()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  return {
    tribes,
    loading,
    createTribe,
    joinTribe,
    leaveTribe,
    initializeDefaultTribes,
    refreshTribes: fetchTribes
  };
}