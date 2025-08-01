import { useState, useEffect } from 'react';
import { useRealAchievements } from './useRealAchievements';

export interface UserLevel {
  currentLevel: number;
  currentXP: number;
  xpForNextLevel: number;
  totalXP: number;
  progressPercentage: number;
  levelTitle: string;
}

// XP required for each level (progresão simplificada)
const XP_PER_LEVEL = [
  0, 100, 200, 300, 450, 700, 1000, 1350, 1750, 2200, 2700, 3250, 3850, 4500, 5200, 5950, 6750, 7600, 8500, 9450, 10450
];

// Level titles based on level ranges
const getLevelTitle = (level: number): string => {
  if (level < 3) return "Novato";
  if (level < 6) return "Iniciante";
  if (level < 10) return "Experiente";
  if (level < 15) return "Veterano";
  if (level < 20) return "Expert";
  return "Lenda";
};

export function useRealUserLevel() {
  const { totalPoints, loading } = useRealAchievements();
  const [userLevel, setUserLevel] = useState<UserLevel>({
    currentLevel: 1,
    currentXP: 0,
    xpForNextLevel: 100,
    totalXP: 0,
    progressPercentage: 0,
    levelTitle: "Novato"
  });

  useEffect(() => {
    if (loading) return;

    // Total XP é igual aos pontos das conquistas
    const totalXP = totalPoints;
    
    // Calculate current level
    let currentLevel = 1;
    let xpUsed = 0;
    
    for (let i = 1; i < XP_PER_LEVEL.length; i++) {
      if (totalXP >= XP_PER_LEVEL[i]) {
        currentLevel = i + 1;
        xpUsed = XP_PER_LEVEL[i];
      } else {
        break;
      }
    }
    
    // Calculate XP progress within current level
    const xpInCurrentLevel = totalXP - xpUsed;
    const xpForNextLevel = currentLevel < XP_PER_LEVEL.length 
      ? XP_PER_LEVEL[currentLevel] - xpUsed 
      : 0;
    
    const progressPercentage = xpForNextLevel > 0 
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
  }, [totalPoints, loading]);

  return { ...userLevel, loading };
}