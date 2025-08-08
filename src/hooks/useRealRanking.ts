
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
      console.log('Fetching comprehensive ranking data...');
      
      // XP levels configuration (capped at level 20)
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

      // Fetch all user profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url');

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        return;
      }

      console.log('Profiles fetched:', profiles?.length);

      // Fetch ALL achievements for ALL users at once
      const { data: allAchievements, error: achievementsError } = await supabase
        .from('user_achievements')
        .select('user_id, achievement_id, points_earned');

      if (achievementsError) {
        console.error('Error fetching achievements:', achievementsError);
        return;
      }

      console.log('All achievements fetched:', allAchievements?.length);

      // Fetch ALL quiz XP bonuses for ALL users at once
      const { data: allQuizBonuses, error: quizError } = await supabase
        .from('quiz_xp_bonuses')
        .select('user_id, bonus_xp');

      if (quizError) {
        console.error('Error fetching quiz bonuses:', quizError);
        return;
      }

      console.log('All quiz bonuses fetched:', allQuizBonuses?.length);

      // Process each user's data
      const usersWithPoints = (profiles || []).map(profile => {
        // Calculate achievement points for this specific user
        const userAchievements = (allAchievements || []).filter(ach => ach.user_id === profile.user_id);
        const achievementPoints = userAchievements.reduce((sum, ach) => sum + (ach.points_earned || 0), 0);
        
        // Calculate quiz bonus XP for this specific user
        const userQuizBonuses = (allQuizBonuses || []).filter(bonus => bonus.user_id === profile.user_id);
        const quizBonusXP = userQuizBonuses.reduce((sum, bonus) => sum + (bonus.bonus_xp || 0), 0);
        
        // TOTAL POINTS = Achievement Points + Quiz Bonus XP
        const totalPoints = achievementPoints + quizBonusXP;
        const achievementsCount = userAchievements.length;
        const level = calculateLevel(totalPoints);
        
        console.log(`User ${profile.display_name}: ${achievementPoints} achievement pts + ${quizBonusXP} quiz XP = ${totalPoints} total`);
        
        return {
          user_id: profile.user_id,
          display_name: profile.display_name || 'Usuário',
          avatar_url: profile.avatar_url,
          total_points: totalPoints,
          achievements_count: achievementsCount,
          level: level
        };
      });

      // Sort by total points (descending), then by level, then by achievements count
      usersWithPoints.sort((a, b) => {
        if (b.total_points !== a.total_points) {
          return b.total_points - a.total_points;
        }
        if (b.level !== a.level) {
          return b.level - a.level;
        }
        return b.achievements_count - a.achievements_count;
      });

      // Add positions to create final ranking
      const finalRanking = usersWithPoints.map((user, index) => ({
        ...user,
        position: index + 1
      }));

      console.log('Final ranking computed:', finalRanking.map(u => `${u.display_name}: ${u.total_points} pts`));

      // Find current user position
      if (user?.id) {
        const currentUserIndex = finalRanking.findIndex(u => u.user_id === user.id);
        if (currentUserIndex !== -1) {
          setUserPosition({
            position: currentUserIndex + 1,
            total_users: finalRanking.length
          });
        }
      }

      setRanking(finalRanking);
    } catch (error) {
      console.error('Error in fetchRanking:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRanking();
  }, []);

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
