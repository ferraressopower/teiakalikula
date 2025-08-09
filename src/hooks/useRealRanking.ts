import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface RankingUser {
  user_id: string;
  display_name: string;
  avatar_url?: string;
  total_points: number;
  level: number;
  achievements_count: number;
  position: number;
}

export interface UserPosition {
  position: number;
  total_users: number;
}

export function useRealRanking() {
  const [ranking, setRanking] = useState<RankingUser[]>([]);
  const [userPosition, setUserPosition] = useState<UserPosition | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchRanking = async () => {
    try {
      console.log('=== INÍCIO FETCH RANKING ===');
      
      // Calculate levels based on points (using same logic as useRealUserLevel)
      const XP_PER_LEVEL = [
        0, 100, 200, 300, 450, 700, 1000, 1350, 1750, 2200, 2700, 3250, 3850, 4500, 5200, 5950, 6750, 7600, 8500, 9450, 10450
      ];
      const MAX_LEVEL = 20;

      const calculateLevel = (totalXP: number): number => {
        let currentLevel = 1;
        for (let i = 1; i < XP_PER_LEVEL.length && i < MAX_LEVEL; i++) {
          if (totalXP >= XP_PER_LEVEL[i]) {
            currentLevel = i + 1;
          } else {
            break;
          }
        }
        const finalLevel = Math.min(currentLevel, MAX_LEVEL);
        return finalLevel;
      };

      // Get all profiles
      console.log('🔍 Buscando todos os perfis...');
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url');

      if (profilesError) {
        console.error('❌ Erro ao buscar perfis:', profilesError);
        return;
      }

      console.log(`✅ ${profiles?.length || 0} perfis encontrados`);

      // Use the exact same logic as useRealAchievements for each user
      const usersArray = await Promise.all((profiles || []).map(async (profile) => {
        const userId = profile.user_id;
        
        // Get user achievements (same as useRealAchievements does)
        const { data: userAchievements } = await supabase
          .from('user_achievements')
          .select('points_earned')
          .eq('user_id', userId);

        // Get quiz bonuses
        const { data: quizBonuses } = await supabase
          .from('quiz_xp_bonuses')
          .select('bonus_xp')
          .eq('user_id', userId);

        // Calculate total points exactly like useRealAchievements
        const achievementPoints = (userAchievements || [])
          .reduce((sum, achievement) => sum + (achievement.points_earned || 0), 0);
        
        const quizBonusPoints = (quizBonuses || [])
          .reduce((sum, bonus) => sum + (bonus.bonus_xp || 0), 0);
        
        const totalPoints = achievementPoints + quizBonusPoints;
        const achievementsCount = userAchievements?.length || 0;
        
        console.log(`👤 ${profile.display_name}: ${achievementPoints} (conquistas) + ${quizBonusPoints} (quiz) = ${totalPoints} pts`);
        
        return {
          user_id: profile.user_id,
          display_name: profile.display_name || 'Usuário',
          avatar_url: profile.avatar_url,
          total_points: totalPoints,
          achievements_count: achievementsCount,
          level: calculateLevel(totalPoints)
        };
      }));

      console.log('📈 Ranking ANTES da ordenação:', usersArray.map(u => `${u.display_name}: ${u.total_points}pts`));

      // Sort by total points (descending), then by level (descending), then by achievements count (descending)
      usersArray.sort((a, b) => {
        if (b.total_points !== a.total_points) {
          return b.total_points - a.total_points;
        }
        if (b.level !== a.level) {
          return b.level - a.level;
        }
        return b.achievements_count - a.achievements_count;
      });

      // Add positions
      const rankingWithPositions = usersArray.map((user, index) => ({
        ...user,
        position: index + 1
      }));

      console.log('🏆 RANKING FINAL:');
      rankingWithPositions.slice(0, 5).forEach((user, index) => {
        console.log(`${index + 1}º lugar: ${user.display_name} - ${user.total_points} pontos (Nível ${user.level})`);
      });

      // Find current user position if user is logged in
      if (user?.id) {
        const currentUserPosition = rankingWithPositions.findIndex(u => u.user_id === user.id);
        if (currentUserPosition !== -1) {
          setUserPosition({
            position: currentUserPosition + 1,
            total_users: rankingWithPositions.length
          });
          console.log(`👤 Posição do usuário atual: ${currentUserPosition + 1}/${rankingWithPositions.length}`);
        }
      }

      setRanking(rankingWithPositions);
      console.log('=== FIM FETCH RANKING ===');
    } catch (error) {
      console.error('💥 Erro geral no fetchRanking:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRanking();
  }, []); // Removed dependency on user.id to load ranking always

  const refreshRanking = () => {
    setLoading(true);
    fetchRanking();
  };

  return {
    ranking,
    userPosition,
    loading,
    refreshRanking,
    hasUsers: ranking.length > 0
  };
}