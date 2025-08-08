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
        console.log(`Calculando nível: ${totalXP} XP = Nível ${finalLevel}`);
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

      // Get user achievements separately to avoid cartesian product  
      console.log('🏆 Buscando conquistas dos usuários...');
      const { data: achievements, error: achievementsError } = await supabase
        .from('user_achievements')
        .select('user_id, points_earned');

      if (achievementsError) {
        console.error('❌ Erro ao buscar conquistas:', achievementsError);
        return;
      }

      console.log(`✅ ${achievements?.length || 0} conquistas encontradas`);

      // Get quiz XP bonuses separately to avoid cartesian product
      console.log('🧠 Buscando bônus de quiz...');
      const { data: quizBonuses, error: quizError } = await supabase
        .from('quiz_xp_bonuses')
        .select('user_id, bonus_xp');

      if (quizError) {
        console.error('❌ Erro ao buscar bônus de quiz:', quizError);
        return;
      }

      console.log(`✅ ${quizBonuses?.length || 0} bônus de quiz encontrados`);

      // Create maps for faster lookup
      const achievementPointsMap = new Map<string, { total: number; count: number }>();
      const quizBonusMap = new Map<string, number>();

      // Process achievements
      (achievements || []).forEach(ach => {
        const userId = ach.user_id;
        const current = achievementPointsMap.get(userId) || { total: 0, count: 0 };
        achievementPointsMap.set(userId, {
          total: current.total + (ach.points_earned || 0),
          count: current.count + 1
        });
      });

      // Process quiz bonuses
      (quizBonuses || []).forEach(bonus => {
        const userId = bonus.user_id;
        const current = quizBonusMap.get(userId) || 0;
        quizBonusMap.set(userId, current + (bonus.bonus_xp || 0));
      });

      console.log('📊 Mapas de pontuação criados:', {
        achievementUsers: achievementPointsMap.size,
        quizUsers: quizBonusMap.size
      });

      // Process the data to calculate points and levels
      const usersArray = (profiles || []).map(profile => {
        const userId = profile.user_id;
        const achievementData = achievementPointsMap.get(userId) || { total: 0, count: 0 };
        const quizBonus = quizBonusMap.get(userId) || 0;
        
        const totalPoints = achievementData.total + quizBonus;
        const achievementsCount = achievementData.count;
        
        console.log(`👤 ${profile.display_name} (${userId.substring(0, 8)}...):`);
        console.log(`   🏆 Conquistas: ${achievementData.total} pts (${achievementsCount} conquistas)`);
        console.log(`   🧠 Quiz Bônus: ${quizBonus} pts`);
        console.log(`   📈 TOTAL: ${totalPoints} pts`);
        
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