import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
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

interface UserProfileContextType {
  userProfile: UserProfile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => void;
  getUserAvatar: () => string;
  getDisplayName: () => string;
  isAvatarImage: () => boolean;
}

const UserProfileContext = createContext<UserProfileContextType | undefined>(undefined);

interface UserProfileProviderProps {
  children: ReactNode;
}

export function UserProfileProvider({ children }: UserProfileProviderProps) {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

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

  const refreshProfile = async () => {
    await fetchUserProfile();
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (userProfile) {
      setUserProfile({ ...userProfile, ...updates });
    }
  };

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

  useEffect(() => {
    fetchUserProfile();
  }, [user?.id]);

  // Set up real-time subscription for profile updates
  useEffect(() => {
    if (!user?.id) return;

    const subscription = supabase
      .channel('profile_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
            setUserProfile(payload.new as UserProfile);
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [user?.id]);

  const value: UserProfileContextType = {
    userProfile,
    loading,
    refreshProfile,
    updateProfile,
    getUserAvatar,
    getDisplayName,
    isAvatarImage,
  };

  return (
    <UserProfileContext.Provider value={value}>
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfileContext() {
  const context = useContext(UserProfileContext);
  if (context === undefined) {
    throw new Error('useUserProfileContext must be used within a UserProfileProvider');
  }
  return context;
}
