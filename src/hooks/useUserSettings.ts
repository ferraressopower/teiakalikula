import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useUserProfileContext } from '@/contexts/UserProfileContext';

export interface UserSettings {
  id?: string;
  user_id: string;
  location?: string;
  language: string;
  push_notifications: boolean;
  notification_comments: boolean;
  notification_mentions: boolean;
  profile_visibility: 'public' | 'private';
  show_location: boolean;
  invite_code?: string;
  created_at?: string;
  updated_at?: string;
}

export function useUserSettings() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { userProfile, updateProfile } = useUserProfileContext();

  // Fetch user settings
  const fetchSettings = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code === 'PGRST116') {
        // No settings found, create default
        const defaultSettings: Partial<UserSettings> = {
          user_id: user.id,
          language: 'pt-BR',
          push_notifications: true,
          notification_comments: true,
          notification_mentions: true,
          profile_visibility: 'public',
          show_location: true,
        };

        const { data: newSettings, error: insertError } = await supabase
          .from('user_settings')
          .insert(defaultSettings as any)
          .select()
          .single();

        if (insertError) throw insertError;
        setSettings(newSettings as UserSettings);
      } else if (error) {
        throw error;
      } else {
        setSettings(data as UserSettings);
      }
    } catch (error) {
      console.error('Error fetching user settings:', error);
    } finally {
      setLoading(false);
    }
  };

  // Update settings
  const updateSettings = async (updates: Partial<UserSettings>) => {
    if (!user?.id || !settings) return;

    try {
      const { data, error } = await supabase
        .from('user_settings')
        .update(updates)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) throw error;
      setSettings(data as UserSettings);
      return data;
    } catch (error) {
      console.error('Error updating settings:', error);
      throw error;
    }
  };

  // Update profile information
  const updateProfileInfo = async (updates: { display_name?: string; location?: string }) => {
    if (!user?.id || !userProfile) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('user_id', user.id);

      if (error) throw error;
      
      // Update context
      updateProfile(updates);
      
      // Also update settings location if provided
      if (updates.location && settings) {
        await updateSettings({ location: updates.location });
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  };

  // Get invite URL
  const getInviteUrl = () => {
    if (!settings?.invite_code) return '';
    const baseUrl = window.location.origin;
    return `${baseUrl}/auth?invite=${settings.invite_code}`;
  };

  // Check if user can receive push notifications
  const canReceivePushNotifications = () => {
    return settings?.push_notifications && 'Notification' in window;
  };

  // Request permission for push notifications
  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  };

  // Show browser notification
  const showBrowserNotification = (title: string, options?: NotificationOptions) => {
    if (!canReceivePushNotifications() || Notification.permission !== 'granted') {
      return;
    }

    new Notification(title, {
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      ...options,
    });
  };

  useEffect(() => {
    fetchSettings();
  }, [user?.id]);

  return {
    settings,
    loading,
    updateSettings,
    updateProfileInfo,
    getInviteUrl,
    canReceivePushNotifications,
    requestNotificationPermission,
    showBrowserNotification,
    refetch: fetchSettings,
  };
}