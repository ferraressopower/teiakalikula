import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface OnlineUser {
  user_id: string;
  display_name: string;
  avatar_url?: string;
  gamification_level?: number;
  presence_ref?: string;
  last_seen?: string;
}

export function useOnlineUsers() {
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setOnlineUsers([]);
      setLoading(false);
      return;
    }

    // Create a unique channel for online presence
    const presenceChannel = supabase.channel('online-users', {
      config: {
        presence: {
          key: user.id,
        },
      },
    });

    // Track current user's presence
    const trackPresence = async () => {
      try {
        // Get user profile data
        const { data: profile } = await supabase
          .from('profiles')
          .select('display_name, avatar_url, gamification_level')
          .eq('user_id', user.id)
          .single();

        const presenceData = {
          user_id: user.id,
          display_name: profile?.display_name || 'Usuário',
          avatar_url: profile?.avatar_url,
          gamification_level: profile?.gamification_level || 1,
          online_at: new Date().toISOString(),
        };

        await presenceChannel.track(presenceData);
      } catch (error) {
        console.error('Error tracking presence:', error);
      }
    };

    // Set up presence event handlers
    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const newState = presenceChannel.presenceState();
        const users: OnlineUser[] = [];
        
        Object.values(newState).forEach((presences: any) => {
          presences.forEach((presence: any) => {
            users.push({
              user_id: presence.user_id,
              display_name: presence.display_name,
              avatar_url: presence.avatar_url,
              gamification_level: presence.gamification_level,
              presence_ref: presence.presence_ref,
              last_seen: presence.online_at,
            });
          });
        });

        // Remove duplicates and sort by level
        const uniqueUsers = users
          .filter((user, index, self) => 
            index === self.findIndex(u => u.user_id === user.user_id)
          )
          .sort((a, b) => (b.gamification_level || 1) - (a.gamification_level || 1))
          .slice(0, 15); // Limit to 15 users for performance

        setOnlineUsers(uniqueUsers);
        setLoading(false);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('User joined:', key, newPresences);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('User left:', key, leftPresences);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await trackPresence();
        }
      });

    // Cleanup function
    return () => {
      presenceChannel.unsubscribe();
    };
  }, [user]);

  const getUserAvatar = (user: OnlineUser): string => {
    if (user.avatar_url) return user.avatar_url;
    return user.display_name?.charAt(0).toUpperCase() || 'U';
  };

  const isAvatarImage = (user: OnlineUser): boolean => {
    return !!user.avatar_url;
  };

  const refreshPresence = async () => {
    if (!user) return;
    
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('display_name, avatar_url, gamification_level')
        .eq('user_id', user.id)
        .single();

      const presenceData = {
        user_id: user.id,
        display_name: profile?.display_name || 'Usuário',
        avatar_url: profile?.avatar_url,
        gamification_level: profile?.gamification_level || 1,
        online_at: new Date().toISOString(),
      };

      const channel = supabase.channel('online-users');
      await channel.track(presenceData);
    } catch (error) {
      console.error('Error refreshing presence:', error);
    }
  };

  return {
    onlineUsers,
    loading,
    getUserAvatar,
    isAvatarImage,
    refreshPresence,
    totalOnline: onlineUsers.length,
  };
}