import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface UserProfile {
  user_id: string;
  display_name: string;
  avatar_url?: string;
  gamification_level: number;
  gamification_points: number;
  bio?: string;
  cover_image?: string;
  created_at?: string;
  role?: string;
}

export function useUserProfile() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!user?.id) {
        setUserProfile(null);
        setLoading(false);
        return;
      }
      
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', user.id)
          .single();
          
        if (!error && data) {
          setUserProfile(data);
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchUserProfile();
  }, [user?.id]);

  // Get unified user avatar - prioritize avatar_url, then initials
  const getUserAvatar = (): string => {
    if (userProfile?.avatar_url) {
      return userProfile.avatar_url;
    }
    
    if (userProfile?.display_name) {
      return userProfile.display_name.charAt(0).toUpperCase();
    }
    
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    
    return 'U';
  };
  
  // Get display name
  const getDisplayName = (): string => {
    return userProfile?.display_name || user?.email?.split('@')[0] || "Usuário";
  };

  // Check if avatar is an image URL or just initials
  const isAvatarImage = (): boolean => {
    return !!userProfile?.avatar_url;
  };

  return {
    userProfile,
    loading,
    getUserAvatar,
    getDisplayName,
    isAvatarImage,
    refreshProfile: () => {
      if (user?.id) {
        const fetchUserProfile = async () => {
          const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', user.id)
            .single();
            
          if (!error && data) {
            setUserProfile(data);
          }
        };
        fetchUserProfile();
      }
    }
  };
}
