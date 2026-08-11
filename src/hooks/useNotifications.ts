import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import shaktiLogoAsset from '@/assets/shakti-marga-logo.jpeg.asset.json';
const kupixawaLogo = shaktiLogoAsset.url;

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  updated_at: string;
  related_post_id?: string;
  related_user_id?: string;
  related_comment_id?: string;
  related_quiz_id?: string;
  icon?: string;
  link?: string;
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('id, user_id, type, title, message, read, created_at, updated_at, related_post_id, related_user_id, related_comment_id, related_quiz_id, icon, link')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      setNotifications(data || []);
      setUnreadCount(data?.filter(n => !n.read).length || 0);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId: string) => {
    if (!user?.id) return;

    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId)
        .eq('user_id', user.id);

      if (error) throw error;

      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    if (!user?.id) return;

    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', user.id)
        .eq('read', false);

      if (error) throw error;

      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  // Create quiz completion notification
  const createQuizNotification = async (quizTitle: string, score: number) => {
    if (!user?.id || score !== 100) return;

    try {
      const { error } = await supabase.rpc('create_notification', {
        p_user_id: user.id,
        p_type: 'quiz_achievement',
        p_title: '🎉 Parabéns!',
        p_message: `Você concluiu o quiz "${quizTitle}" com 100% de aproveitamento!`,
        p_icon: 'trophy',
        p_link: '/learning'
      });

      if (error) throw error;
    } catch (error) {
      console.error('Error creating quiz notification:', error);
    }
  };

  // Set up real-time subscription
  useEffect(() => {
    if (!user?.id) return;

    fetchNotifications();

    // Subscribe to new notifications
    const channel = supabase
      .channel(`notifications_${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        async (payload) => {
          const newNotification = payload.new as Notification;
          setNotifications(prev => [newNotification, ...prev]);
          setUnreadCount(prev => prev + 1);
          
          // Check user notification settings before showing browser notification
          try {
            const { data: userSettings, error } = await supabase
              .from('user_settings')
              .select('push_notifications, notification_comments, notification_mentions')
              .eq('user_id', user.id)
              .single();

            if (error) {
              console.error('Error fetching user settings for notifications:', error);
              return;
            }

            // Determine if we should show notification based on type and user preferences
            let shouldShowNotification = false;
            
            if (userSettings?.push_notifications) {
              switch (newNotification.type) {
                case 'comment':
                  shouldShowNotification = userSettings.notification_comments;
                  break;
                case 'mention':
                  shouldShowNotification = userSettings.notification_mentions;
                  break;
                case 'like':
                case 'quiz_achievement':
                default:
                  shouldShowNotification = true; // Show other notifications if push is enabled
                  break;
              }
            }

            // Show browser notification if user has enabled it and browser supports it
            if (shouldShowNotification && 'Notification' in window && Notification.permission === 'granted') {
              new Notification(newNotification.title, {
                body: newNotification.message,
                icon: kupixawaLogo,
                tag: newNotification.id,
                badge: kupixawaLogo,
                requireInteraction: false,
                silent: false
              });
            }
          } catch (error) {
            console.error('Error checking notification settings:', error);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          const updatedNotification = payload.new as Notification;
          setNotifications(prev => 
            prev.map(n => n.id === updatedNotification.id ? updatedNotification : n)
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    createQuizNotification,
    refetch: fetchNotifications
  };
}