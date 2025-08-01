import { useState, useEffect, useRef } from 'react';
import { useRealAchievements } from './useRealAchievements';

interface Achievement {
  id: number;
  name: string;
  description: string;
  points: number;
  icon: string;
  iconColor: string;
}

export function useAchievementNotifications() {
  const { achievements } = useRealAchievements();
  const [currentNotification, setCurrentNotification] = useState<Achievement | null>(null);
  const [queue, setQueue] = useState<Achievement[]>([]);
  const previousUnlockedCount = useRef<number>(0);

  useEffect(() => {
    const unlockedAchievements = achievements.filter(a => a.unlocked);
    const currentUnlockedCount = unlockedAchievements.length;

    // If we have more unlocked achievements than before, show notification for new ones
    if (previousUnlockedCount.current > 0 && currentUnlockedCount > previousUnlockedCount.current) {
      const newAchievements = unlockedAchievements.slice(previousUnlockedCount.current);
      
      // Add new achievements to queue
      setQueue(prev => [...prev, ...newAchievements]);
    }

    previousUnlockedCount.current = currentUnlockedCount;
  }, [achievements]);

  // Process queue
  useEffect(() => {
    if (!currentNotification && queue.length > 0) {
      const nextAchievement = queue[0];
      setCurrentNotification(nextAchievement);
      setQueue(prev => prev.slice(1));
    }
  }, [currentNotification, queue]);

  const closeNotification = () => {
    setCurrentNotification(null);
  };

  return {
    currentNotification,
    closeNotification
  };
}