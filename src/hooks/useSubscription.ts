import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export type SubscriptionPlan = 'free' | 'monthly' | 'intermediate' | 'premium';

export interface Subscription {
  id: string;
  user_id: string;
  plan: SubscriptionPlan;
  status: string;
  started_at: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}

export interface QuizUsage {
  id: string;
  user_id: string;
  month_year: string;
  quiz_count: number;
  created_at: string;
  updated_at: string;
}

export function useSubscription() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [monthlyQuizCount, setMonthlyQuizCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchSubscription = async () => {
    if (!user?.id) {
      setSubscription(null);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching subscription:', error);
        return;
      }

      setSubscription(data);
    } catch (error) {
      console.error('Error fetching subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuizCount = async () => {
    if (!user?.id) return;

    try {
      const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM format
      const { data, error } = await supabase
        .from('monthly_quiz_usage')
        .select('quiz_count')
        .eq('user_id', user.id)
        .eq('month_year', currentMonth)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching quiz count:', error);
        return;
      }

      setMonthlyQuizCount(data?.quiz_count || 0);
    } catch (error) {
      console.error('Error fetching quiz count:', error);
    }
  };

  const incrementQuizCount = async (): Promise<boolean> => {
    if (!user?.id) return false;

    try {
      const { data, error } = await supabase.rpc('increment_quiz_count', {
        user_uuid: user.id
      });

      if (error) {
        console.error('Error incrementing quiz count:', error);
        return false;
      }

      setMonthlyQuizCount(data);
      return true;
    } catch (error) {
      console.error('Error incrementing quiz count:', error);
      return false;
    }
  };

  const canAccessFeature = (feature: string): boolean => {
    if (!subscription) return false;

    const plan = subscription.plan;
    
    switch (feature) {
      case 'spaces':
      case 'events':
        return ['monthly', 'intermediate', 'premium'].includes(plan);
      case 'exclusive_content':
        return ['intermediate', 'premium'].includes(plan);
      case 'lovable_remix':
        return plan === 'premium';
      default:
        return false;
    }
  };

  const canTakeQuiz = (): boolean => {
    if (!subscription) return false;
    
    if (subscription.plan === 'free') {
      return monthlyQuizCount < 3;
    }
    
    return true;
  };

  const getQuizProgress = (): { current: number; max: number; percentage: number } => {
    if (subscription?.plan !== 'free') {
      return { current: monthlyQuizCount, max: -1, percentage: 100 }; // Unlimited
    }
    
    const current = Math.min(monthlyQuizCount, 3);
    const percentage = (current / 3) * 100;
    
    return { current, max: 3, percentage };
  };

  const getPlanBadge = (): string | null => {
    if (!subscription) return null;
    
    switch (subscription.plan) {
      case 'intermediate':
        return '⚡Intermediário';
      case 'premium':
        return '⚡Premium';
      default:
        return null;
    }
  };

  const isExpired = (): boolean => {
    if (!subscription?.expires_at) return false;
    return new Date(subscription.expires_at) < new Date();
  };

  useEffect(() => {
    fetchSubscription();
    fetchQuizCount();
  }, [user?.id]);

  // Set up real-time subscription for subscription updates
  useEffect(() => {
    if (!user?.id) return;

    const subscription_channel = supabase
      .channel('subscription_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'subscriptions',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          fetchSubscription();
        }
      )
      .subscribe();

    const quiz_channel = supabase
      .channel('quiz_usage_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'monthly_quiz_usage',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          fetchQuizCount();
        }
      )
      .subscribe();

    return () => {
      subscription_channel.unsubscribe();
      quiz_channel.unsubscribe();
    };
  }, [user?.id]);

  return {
    subscription,
    monthlyQuizCount,
    loading,
    incrementQuizCount,
    canAccessFeature,
    canTakeQuiz,
    getQuizProgress,
    getPlanBadge,
    isExpired,
    refreshSubscription: fetchSubscription,
    refreshQuizCount: fetchQuizCount
  };
}