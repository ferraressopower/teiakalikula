import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface Activity {
  id: string;
  user_id: string;
  activity_type: string;
  action_text: string;
  target_text: string | null;
  target_id: string | null;
  target_type: string | null;
  created_at: string;
  user_name?: string;
  user_avatar?: string;
  user_level?: number;
}

export function useActivities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchActivities = async () => {
    try {
      // Fetch activities
      const { data: activitiesData, error: activitiesError } = await supabase
        .from('activities')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (activitiesError) throw activitiesError;

      // Fetch profiles for the users
      const userIds = [...new Set(activitiesData?.map(a => a.user_id) || [])];
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, display_name, gamification_level')
        .in('user_id', userIds);

      if (profilesError) throw profilesError;

      // Create a map of profiles by user_id
      const profilesMap = new Map(
        profilesData?.map(profile => [profile.user_id, profile]) || []
      );

      const formattedActivities = activitiesData?.map(activity => {
        const profile = profilesMap.get(activity.user_id);
        return {
          ...activity,
          user_name: profile?.display_name || 'Usuário',
          user_avatar: profile?.display_name?.substring(0, 2).toUpperCase() || 'U',
          user_level: profile?.gamification_level || 1,
        };
      }) || [];

      setActivities(formattedActivities);
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const createActivity = async (
    activityType: string,
    actionText: string,
    targetText?: string,
    targetId?: string,
    targetType?: string
  ) => {
    if (!user) return;

    try {
      const { data, error } = await supabase.rpc('create_activity', {
        p_user_id: user.id,
        p_activity_type: activityType,
        p_action_text: actionText,
        p_target_text: targetText || null,
        p_target_id: targetId || null,
        p_target_type: targetType || null,
      });

      if (error) throw error;

      // Refresh activities after creating one
      fetchActivities();
      
      return data;
    } catch (error) {
      console.error('Error creating activity:', error);
      throw error;
    }
  };

  const formatTimeAgo = (timestamp: string): string => {
    const now = new Date();
    const activityTime = new Date(timestamp);
    const diffInMs = now.getTime() - activityTime.getTime();
    const diffInMins = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMs / 3600000);
    const diffInDays = Math.floor(diffInMs / 86400000);

    if (diffInMins < 1) return 'agora';
    if (diffInMins < 60) return `${diffInMins}min`;
    if (diffInHours < 24) return `${diffInHours}h`;
    if (diffInDays < 7) return `${diffInDays}d`;
    return activityTime.toLocaleDateString('pt-BR');
  };

  useEffect(() => {
    fetchActivities();

    // Set up real-time subscription for activities
    const channel = supabase
      .channel('activities-real-time')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'activities'
        },
        (payload) => {
          console.log('Nova atividade recebida:', payload.new);
          // Refetch activities to get the updated list with profile data
          fetchActivities();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'activities'
        },
        (payload) => {
          console.log('Atividade atualizada:', payload.new);
          fetchActivities();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'activities'
        },
        (payload) => {
          console.log('Atividade removida:', payload.old);
          fetchActivities();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return {
    activities,
    loading,
    createActivity,
    formatTimeAgo,
    refetch: fetchActivities
  };
}