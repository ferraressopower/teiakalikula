import { useState, useEffect } from 'react';
import { useRealAchievements } from './useRealAchievements';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface UserLevel {
  currentLevel: number;
  currentXP: number;
  xpForNextLevel: number;
  totalXP: number;
  progressPercentage: number;
  levelTitle: string;
}

// XP required for each level (limited to level 20)
const XP_PER_LEVEL = [
  0, 100, 200, 300, 450, 700, 1000, 1350, 1750, 2200, 2700, 3250, 3850, 4500, 5200, 5950, 6750, 7600, 8500, 9450, 10450
];
const MAX_LEVEL = 20;

// Level titles based on level ranges
const getLevelTitle = (level: number): string => {
  if (level < 6) return "Iniciante";
  if (level < 10) return "Experiente";
  if (level < 15) return "Veterano";
  if (level < 20) return "Expert";
  return "Lenda";
};

export function useRealUserLevel() {
  const { totalPoints, loading } = useRealAchievements();
  const { user } = useAuth();
  const [userLevel, setUserLevel] = useState<UserLevel>({
    currentLevel: 1,
    currentXP: 0,
    xpForNextLevel: 100,
    totalXP: 0,
    progressPercentage: 0,
    levelTitle: "Iniciante"
  });
  const [quizXP, setQuizXP] = useState(0);

  // Fetch quiz XP bonuses
  useEffect(() => {
    if (!user?.id) return;

    const fetchQuizXP = async () => {
      const { data, error } = await supabase
        .from('quiz_xp_bonuses')
        .select('bonus_xp')
        .eq('user_id', user.id);

      if (!error && data) {
        const totalQuizXP = data.reduce((sum, bonus) => sum + bonus.bonus_xp, 0);
        setQuizXP(totalQuizXP);
      }
    };

    fetchQuizXP();
  }, [user?.id]);

  useEffect(() => {
    if (loading) return;

    // Total XP includes achievements + quiz bonuses
    const totalXP = totalPoints + quizXP;
    
    // Calculate current level (cap at level 20)
    let currentLevel = 1;
    let xpUsed = 0;
    
    for (let i = 1; i < XP_PER_LEVEL.length && i < MAX_LEVEL; i++) {
      if (totalXP >= XP_PER_LEVEL[i]) {
        currentLevel = i + 1;
        xpUsed = XP_PER_LEVEL[i];
      } else {
        break;
      }
    }
    
    // Cap level at MAX_LEVEL
    if (currentLevel > MAX_LEVEL) {
      currentLevel = MAX_LEVEL;
    }
    
    // Calculate XP progress within current level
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
      progressPercentage,
      levelTitle: getLevelTitle(currentLevel)
    });
  }, [totalPoints, quizXP, loading]);

  return { ...userLevel, loading };
}