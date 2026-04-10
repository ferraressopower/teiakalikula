import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useUserPermissions } from '@/hooks/useUserPermissions';
import { useConversionTracking } from '@/hooks/useConversionTracking';

// Minimum interval between Stripe checks (5 minutes)
const CHECK_THROTTLE_MS = 300_000;

export type SubscriptionPlan = 'free' | 'pro';

export type UserSubscription = {
  user_id: string;
  subscription_tier: SubscriptionPlan;
  subscribed: boolean;
  subscription_end?: string;
};

export function useSubscription() {
  const { user } = useAuth();
  const { permissions } = useUserPermissions();
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [monthlyQuizCount, setMonthlyQuizCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const { trackConversion } = useConversionTracking();
  const lastCheckRef = useRef<number>(0);

  const checkSubscription = async (force = false) => {
    if (!user) {
      setSubscription(null);
      setLoading(false);
      return;
    }

    // Throttle: skip if called less than 60s ago (unless forced)
    const now = Date.now();
    if (!force && now - lastCheckRef.current < CHECK_THROTTLE_MS) {
      setLoading(false);
      return;
    }
    lastCheckRef.current = now;

    try {
      const { data, error } = await supabase.functions.invoke('check-subscription');
      
      if (error) {
        console.error('Error checking subscription:', error);
        // Set default free subscription on error
        setSubscription({
          user_id: user.id,
          subscription_tier: 'free',
          subscribed: false
        });
        return;
      }

      setSubscription({
        user_id: user.id,
        subscription_tier: data.subscription_tier || 'free',
        subscribed: data.subscribed || false,
        subscription_end: data.subscription_end
      });
    } catch (error) {
      console.error('Error checking subscription:', error);
      setSubscription({
        user_id: user.id,
        subscription_tier: 'free',
        subscribed: false
      });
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
    // Admins always have access to all features
    if (permissions.isAdmin) return true;
    
    if (!subscription) return false;
    
    switch (feature) {
      case 'spaces':
      case 'events':
        return subscription.subscription_tier === 'pro' && subscription.subscribed;
      default:
        return true;
    }
  };

  const canTakeQuiz = (): boolean => {
    // Admins have unlimited quiz access
    if (permissions.isAdmin) return true;
    
    if (!subscription) return false;
    
    // Pro users have unlimited quizzes
    if (subscription.subscription_tier === 'pro' && subscription.subscribed) return true;
    
    // Free users are limited to 5 quizzes per month
    return monthlyQuizCount < 5;
  };

  const getQuizProgress = () => {
    if (!subscription || (subscription.subscription_tier === 'pro' && subscription.subscribed)) return null;
    return {
      current: monthlyQuizCount,
      limit: 5,
      percentage: (monthlyQuizCount / 5) * 100
    };
  };

  const getPlanBadge = (): string | null => {
    if (!subscription || !subscription.subscribed) return null;
    
    switch (subscription.subscription_tier) {
      case 'pro':
        return '⚡Pro';
      default:
        return null;
    }
  };

  const isExpired = (): boolean => {
    if (!subscription?.subscription_end) return false;
    return new Date(subscription.subscription_end) < new Date();
  };

  useEffect(() => {
    if (user) {
      checkSubscription();
      fetchQuizCount();
    } else {
      setSubscription(null);
      setMonthlyQuizCount(0);
    }
  }, [user]);

  // Re-check subscription when returning from Stripe or when tab gains focus
  useEffect(() => {
    const onFocus = () => {
      if (user) {
        checkSubscription();
        fetchQuizCount();
      }
    };
    window.addEventListener('focus', onFocus);

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && user) {
        checkSubscription();
        fetchQuizCount();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [user]);

  // If returning from Stripe success, refresh status and clean URL
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('checkout') === 'success') {
      const sessionId = params.get('session_id');

      // Invoke check-subscription with sessionId to get amount_total
      const handleCheckoutSuccess = async () => {
        try {
          // Force check after checkout (bypass throttle)
          lastCheckRef.current = 0;
          const { data } = await supabase.functions.invoke('check-subscription', {
            body: sessionId ? { sessionId } : undefined,
          });

          if (data) {
            setSubscription({
              user_id: user!.id,
              subscription_tier: data.subscription_tier || 'free',
              subscribed: data.subscribed || false,
              subscription_end: data.subscription_end,
            });

            // Track conversion with real revenue value
            trackConversion('purchase', data.amount_total ?? undefined);
          }
        } catch (e) {
          console.error('Error on checkout success check:', e);
          trackConversion('purchase');
        }

        fetchQuizCount();
      };

      handleCheckoutSuccess();

      params.delete('checkout');
      params.delete('session_id');
      const newSearch = params.toString();
      const newUrl = window.location.pathname + (newSearch ? `?${newSearch}` : '');
      window.history.replaceState({}, '', newUrl);
    }
  }, []);

  return {
    subscription,
    monthlyQuizCount,
    loading,
    checkSubscription,
    fetchQuizCount,
    incrementQuizCount,
    canAccessFeature,
    canTakeQuiz,
    getQuizProgress,
    getPlanBadge,
    isExpired,
  };
}
