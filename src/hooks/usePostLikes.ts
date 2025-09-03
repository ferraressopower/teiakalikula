import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface PostLikeWithProfile {
  id: string;
  user_id: string;
  created_at: string;
  profiles?: {
    display_name: string | null;
    avatar_url: string | null;
  };
}

export function usePostLikes(postId: string) {
  const [likes, setLikes] = useState<PostLikeWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchLikes = async () => {
    if (!postId) return;

    try {
      // First get the likes
      const { data: likesData, error: likesError } = await supabase
        .from('post_likes')
        .select('id, user_id, created_at')
        .eq('post_id', postId)
        .order('created_at', { ascending: false });

      if (likesError) throw likesError;

      if (!likesData || likesData.length === 0) {
        setLikes([]);
        return;
      }

      // Get unique user IDs
      const userIds = [...new Set(likesData.map(like => like.user_id))];

      // Fetch profiles for these users
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url')
        .in('user_id', userIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
      }

      // Create a map of profiles by user_id
      const profilesMap = new Map(
        profilesData?.map(profile => [profile.user_id, profile]) || []
      );

      // Combine likes with profile data
      const likesWithProfiles = likesData.map(like => ({
        ...like,
        profiles: profilesMap.get(like.user_id)
      }));

      setLikes(likesWithProfiles);
    } catch (error) {
      console.error('Error fetching post likes:', error);
    } finally {
      setLoading(false);
    }
  };

  // Set up real-time subscription
  useEffect(() => {
    if (!postId) return;

    fetchLikes();

    // Subscribe to likes changes
    const channel = supabase
      .channel(`post_likes_${postId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'post_likes',
          filter: `post_id=eq.${postId}`
        },
        () => {
          fetchLikes();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [postId]);

  return {
    likes,
    loading,
    refetch: fetchLikes
  };
}