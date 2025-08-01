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

// XP required for each level (exponential growth)
const XP_PER_LEVEL = [
  0, 100, 250, 450, 700, 1000, 1350, 1750, 2200, 2700, 3250, 3850, 4500, 5200, 5950, 6750, 7600, 8500, 9450, 10450, 11500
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

export function useUserLevel() {
  const { totalPoints } = useRealAchievements();
  const [userLevel, setUserLevel] = useState<UserLevel>({
    currentLevel: 1,
    currentXP: 0,
    xpForNextLevel: 100,
    totalXP: 0,
    progressPercentage: 0,
    levelTitle: "Novato"
  });

  useEffect(() => {
    // Base XP is 340 (as shown in current sidebar) + achievement points
    const baseXP = 340;
    const totalXP = baseXP + totalPoints;
    
    // Calculate current level
    let currentLevel = 1;
    let xpUsed = 0;
    
    for (let i = 1; i < XP_PER_LEVEL.length; i++) {
      if (totalXP >= XP_PER_LEVEL[i]) {
        currentLevel = i;
        xpUsed = XP_PER_LEVEL[i];
      } else {
        break;
      }
    }
    
    // Calculate XP progress within current level
    const xpInCurrentLevel = totalXP - xpUsed;
    const xpForNextLevel = currentLevel < XP_PER_LEVEL.length - 1 
      ? XP_PER_LEVEL[currentLevel + 1] - xpUsed 
      : 0;
    
    const progressPercentage = xpForNextLevel > 0 
      ? Math.round((xpInCurrentLevel / (xpForNextLevel + xpInCurrentLevel)) * 100)
      : 100;

    setUserLevel({
      currentLevel,
      currentXP: xpInCurrentLevel,
      xpForNextLevel,
      totalXP,
      progressPercentage,
      levelTitle: getLevelTitle(currentLevel)
    });
  }, [totalPoints]);

  return userLevel;
}