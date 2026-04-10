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
        .select('user_id, display_name, avatar_url')
        .limit(50);

      if (profilesError) {
        console.error('❌ Erro ao buscar perfis:', profilesError);
        return;
      }

      console.log(`✅ ${profiles?.length || 0} perfis encontrados`);

      // Get ALL user achievements and quiz bonuses with the new RLS policies
      console.log('🏆 Buscando conquistas desbloqueadas de todos os usuários...');
      const [achievementsResponse, quizBonusesResponse] = await Promise.all([
        supabase
          .from('user_achievements')
          .select('user_id, achievement_id'),
        supabase
          .from('quiz_xp_bonuses')
          .select('user_id, bonus_xp')
      ]);

      if (achievementsResponse.error) {
        console.error('❌ Erro ao buscar conquistas:', achievementsResponse.error);
        return;
      }

      if (quizBonusesResponse.error) {
        console.error('❌ Erro ao buscar bônus de quiz:', quizBonusesResponse.error);
        return;
      }

      const allUserAchievements = achievementsResponse.data || [];
      const allQuizBonuses = quizBonusesResponse.data || [];

      console.log(`✅ ${allUserAchievements.length} conquistas encontradas`);
      console.log(`✅ ${allQuizBonuses.length} bônus de quiz encontrados`);

      // Achievement points mapping (exactly same as useRealAchievements)
      const achievementPointsMap = {
        1: 20,   // Primeiro Post
        2: 20,   // Conversador
        3: 40,   // Popular
        4: 40,   // Líder de Grupo
        5: 60,   // Influenciador
        6: 80,   // Colaborador
        7: 100,  // Especialista
        8: 20,   // Estudante
        9: 60,   // Estudioso
        10: 80,  // Mestre do Desafio
        11: 60,  // Comunicador
        12: 40,  // Criador Visual
        13: 50,  // Engajador
        14: 40   // Conector
      };

      // Process users with correct point calculation (same logic as useRealAchievements)
      const usersArray = (profiles || []).map(profile => {
        const userId = profile.user_id;
        
        // Get user's unlocked achievements
        const userUnlockedAchievements = allUserAchievements.filter(ua => ua.user_id === userId);
        
        // Calculate achievement points (same as useRealAchievements)
        const achievementPoints = userUnlockedAchievements
          .reduce((sum, ua) => sum + (achievementPointsMap[ua.achievement_id] || 0), 0);
        
        // Get user's quiz bonuses
        const userQuizBonuses = allQuizBonuses.filter(qb => qb.user_id === userId);
        
        // Calculate quiz bonus points
        const quizBonusPoints = userQuizBonuses
          .reduce((sum, qb) => sum + (qb.bonus_xp || 0), 0);
        
        const totalPoints = achievementPoints + quizBonusPoints;
        const achievementsCount = userUnlockedAchievements.length;
        
        console.log(`👤 ${profile.display_name}: ${achievementPoints} (conquistas) + ${quizBonusPoints} (quiz) = ${totalPoints} pts`);
        
        return {
          user_id: profile.user_id,
          display_name: profile.display_name || 'Usuário',
          avatar_url: profile.avatar_url,
          total_points: totalPoints,
          achievements_count: achievementsCount,
          level: calculateLevel(totalPoints)
        };
      });

      console.log('📈 Ranking ANTES da ordenação:', usersArray.map(u => `${u.display_name}: ${u.total_points}pts`));

      // Filter out users with 0 points
      const activeUsers = usersArray.filter(u => u.total_points > 0);

      // Sort by total points (descending), then by level (descending), then by achievements count (descending)
      activeUsers.sort((a, b) => {
        if (b.total_points !== a.total_points) {
          return b.total_points - a.total_points;
        }
        if (b.level !== a.level) {
          return b.level - a.level;
        }
        return b.achievements_count - a.achievements_count;
      });

      // Add positions
      const rankingWithPositions = activeUsers.map((user, index) => ({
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