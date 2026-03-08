import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export function useConversionTracking() {
  const { user } = useAuth();

  const trackConversion = (
    type: string,
    value?: number,
    metadata?: Record<string, unknown>
  ) => {
    if (!user?.id) return;

    // Fire-and-forget
    supabase.functions
      .invoke('track-email-conversion', {
        body: {
          user_id: user.id,
          conversion_type: type,
          conversion_value: value ?? 0,
          metadata: metadata ?? {},
        },
      })
      .catch(() => {
        // Silently ignore - non-critical tracking
      });
  };

  return { trackConversion };
}
