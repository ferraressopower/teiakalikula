import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface HerbAchievement {
  id: number;
  name: string;
  description: string;
  icon: string;
  points: number;
  requirement_type: string;
  requirement_count: number;
  unlocked?: boolean;
  unlocked_at?: string;
  points_earned?: number;
}

export function useHerbAchievements() {
  const [achievements, setAchievements] = useState<HerbAchievement[]>([]);
  const [totalPoints, setTotalPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchAchievements = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      // Buscar todas as conquistas disponíveis
      const { data: allAchievements, error: achievementsError } = await supabase
        .from('herb_achievements')
        .select('*')
        .order('points', { ascending: true });

      if (achievementsError) throw achievementsError;

      // Buscar conquistas desbloqueadas pelo usuário
      const { data: userAchievements, error: userError } = await supabase
        .from('user_herb_achievements')
        .select('*')
        .eq('user_id', user.id);

      if (userError) throw userError;

      // Combinar dados
      const userAchievementMap = new Map(
        userAchievements?.map(ua => [ua.achievement_id, ua]) || []
      );

      const achievementsWithStatus = (allAchievements || []).map(achievement => {
        const userAchievement = userAchievementMap.get(achievement.id);
        return {
          ...achievement,
          unlocked: !!userAchievement,
          unlocked_at: userAchievement?.unlocked_at,
          points_earned: userAchievement?.points_earned || 0
        };
      });

      setAchievements(achievementsWithStatus);
      
      // Calcular total de pontos
      const total = userAchievements?.reduce((sum, ua) => sum + (ua.points_earned || 0), 0) || 0;
      setTotalPoints(total);

    } catch (error) {
      console.error('Error fetching herb achievements:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUserStats = async () => {
    if (!user?.id) return null;

    try {
      // Estatísticas de descobertas
      const { count: discoveryCount } = await supabase
        .from('herb_discoveries')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      const { count: validatedDiscoveryCount } = await supabase
        .from('herb_discoveries')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_validated', true);

      // Estatísticas de validações
      const { count: validationCount } = await supabase
        .from('herb_validations')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      // Estatísticas de nomes regionais
      const { count: regionalNameCount } = await supabase
        .from('herb_regional_names')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      return {
        discoveries: discoveryCount || 0,
        validatedDiscoveries: validatedDiscoveryCount || 0,
        validations: validationCount || 0,
        regionalNames: regionalNameCount || 0
      };
    } catch (error) {
      console.error('Error fetching user stats:', error);
      return null;
    }
  };

  const getProgressToNextAchievement = (type: string, currentCount: number) => {
    const nextAchievement = achievements
      .filter(a => a.requirement_type === type && !a.unlocked && a.requirement_count > currentCount)
      .sort((a, b) => a.requirement_count - b.requirement_count)[0];

    if (!nextAchievement) return null;

    return {
      achievement: nextAchievement,
      progress: currentCount,
      target: nextAchievement.requirement_count,
      percentage: Math.min(100, (currentCount / nextAchievement.requirement_count) * 100)
    };
  };

  useEffect(() => {
    fetchAchievements();

    // Configurar realtime para atualizações automáticas
    const channel = supabase
      .channel('herb_achievements_changes')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'user_herb_achievements' },
        (payload) => {
          if (payload.new.user_id === user?.id) {
            fetchAchievements();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  return {
    achievements,
    totalPoints,
    loading,
    getUserStats,
    getProgressToNextAchievement,
    refreshAchievements: fetchAchievements
  };
}