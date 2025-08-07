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
      // Get user achievements and calculate points and levels
      const { data: usersWithAchievements, error } = await supabase
        .from('user_achievements')
        .select(`
          user_id,
          points_earned
        `);

      if (error) {
        console.error('Error fetching achievements:', error);
        return;
      }

      // Get quiz XP bonuses
      const { data: quizBonuses } = await supabase
        .from('quiz_xp_bonuses')
        .select(`
          user_id,
          bonus_xp
        `);

      // Group by user and calculate totals
      const userStats = new Map<string, {
        user_id: string;
        total_points: number;
        achievements_count: number;
      }>();

      // Process achievements
      usersWithAchievements?.forEach((achievement) => {
        const userId = achievement.user_id;
        
        if (!userStats.has(userId)) {
          userStats.set(userId, {
            user_id: userId,
            total_points: 0,
            achievements_count: 0
          });
        }

        const userStat = userStats.get(userId)!;
        userStat.total_points += achievement.points_earned;
        userStat.achievements_count += 1;
      });

      // Add quiz XP bonuses
      quizBonuses?.forEach((bonus) => {
        const userId = bonus.user_id;
        
        if (!userStats.has(userId)) {
          userStats.set(userId, {
            user_id: userId,
            total_points: 0,
            achievements_count: 0
          });
        }

        const userStat = userStats.get(userId)!;
        userStat.total_points += bonus.bonus_xp;
      });

      // Get profiles for users with achievements
      const userIds = Array.from(userStats.keys());
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url')
        .in('user_id', userIds);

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
        return Math.min(currentLevel, MAX_LEVEL);
      };

      // Convert to array and add levels with profile data
      const usersArray = Array.from(userStats.values()).map(user => {
        const profile = profiles?.find(p => p.user_id === user.user_id);
        return {
          ...user,
          display_name: profile?.display_name || 'Usuário',
          avatar_url: profile?.avatar_url,
          level: calculateLevel(user.total_points)
        };
      });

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

      // Find current user position if user is logged in
      if (user?.id) {
        const currentUserPosition = rankingWithPositions.findIndex(u => u.user_id === user.id);
        if (currentUserPosition !== -1) {
          setUserPosition({
            position: currentUserPosition + 1,
            total_users: rankingWithPositions.length
          });
        }
      }

      setRanking(rankingWithPositions);
    } catch (error) {
      console.error('Error in fetchRanking:', error);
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