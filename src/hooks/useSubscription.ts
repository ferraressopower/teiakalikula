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
        .maybeSingle();

      if (error) {
        console.error('Error fetching subscription:', error);
      }

      if (!data) {
        const { data: created, error: insertError } = await supabase
          .from('subscriptions')
          .insert({ user_id: user.id, plan: 'free', status: 'active' })
          .select()
          .single();
        if (insertError) {
          console.error('Error creating free subscription:', insertError);
        }
        setSubscription(created || null);
      } else {
        setSubscription(data);
      }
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
        return ['monthly'].includes(plan);
      case 'exclusive_content':
      case 'lovable_remix':
        return ['monthly'].includes(plan);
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
      case 'monthly':
        return '⚡Pro';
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

  useEffect(() => {
    const handler = () => {
      fetchSubscription();
      fetchQuizCount();
    };
    window.addEventListener('subscription-changed', handler as EventListener);
    return () => window.removeEventListener('subscription-changed', handler as EventListener);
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