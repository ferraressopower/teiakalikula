import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface UserLevel {
  currentLevel: number;
  currentXP: number;
  xpForNextLevel: number;
  totalXP: number;
  progressPercentage: number;
}

// XP required for each level (same as useRealRanking)
const XP_PER_LEVEL = [
  0, 100, 200, 300, 450, 700, 1000, 1350, 1750, 2200, 2700, 3250, 3850, 4500, 5200, 5950, 6750, 7600, 8500, 9450, 10450
];
const MAX_LEVEL = 20;

// Calculate level based on total XP (same logic as useRealRanking)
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

export function useRealUserLevel() {
  const { user } = useAuth();
  const [userLevel, setUserLevel] = useState<UserLevel>({
    currentLevel: 1,
    currentXP: 0,
    xpForNextLevel: 100,
    totalXP: 0,
    progressPercentage: 0
  });
  const [loading, setLoading] = useState(true);

  // Fetch user's real data using the same logic as ranking
  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    const fetchUserData = async () => {
      try {
        // Achievement points mapping (same as useRealRanking)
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

        // Get user's unlocked achievements and quiz bonuses
        const [achievementsResponse, quizBonusesResponse] = await Promise.all([
          supabase
            .from('user_achievements')
            .select('achievement_id')
            .eq('user_id', user.id),
          supabase
            .from('quiz_xp_bonuses')
            .select('bonus_xp')
            .eq('user_id', user.id)
        ]);

        if (achievementsResponse.error || quizBonusesResponse.error) {
          console.error('Error fetching user data:', achievementsResponse.error || quizBonusesResponse.error);
          setLoading(false);
          return;
        }

        const userAchievements = achievementsResponse.data || [];
        const userQuizBonuses = quizBonusesResponse.data || [];

        // Calculate achievement points (same logic as useRealRanking)
        const achievementPoints = userAchievements
          .reduce((sum, ua) => sum + (achievementPointsMap[ua.achievement_id] || 0), 0);

        // Calculate quiz bonus points
        const quizBonusPoints = userQuizBonuses
          .reduce((sum, qb) => sum + (qb.bonus_xp || 0), 0);

        const totalXP = achievementPoints + quizBonusPoints;
        
        // Calculate level using the same function as ranking
        const currentLevel = calculateLevel(totalXP);
        
        // Calculate XP progress within current level
        let xpUsed = 0;
        for (let i = 1; i < currentLevel && i < XP_PER_LEVEL.length; i++) {
          xpUsed = XP_PER_LEVEL[i];
        }
        
        const xpInCurrentLevel = totalXP - xpUsed;
        const xpForNextLevel = currentLevel < MAX_LEVEL && currentLevel < XP_PER_LEVEL.length 
          ? XP_PER_LEVEL[currentLevel] - xpUsed 
          : 0;
        
        const progressPercentage = currentLevel >= MAX_LEVEL 
          ? 100
          : xpForNextLevel > 0 
          ? Math.round((xpInCurrentLevel / (xpInCurrentLevel + xpForNextLevel)) * 100)
          : 100;

        setUserLevel({
          currentLevel,
          currentXP: xpInCurrentLevel,
          xpForNextLevel,
          totalXP,
          progressPercentage
        });
      } catch (error) {
        console.error('Error calculating user level:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user?.id]);

  return { ...userLevel, loading };
}