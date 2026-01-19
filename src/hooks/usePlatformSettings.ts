import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface PlatformSetting {
  id: string;
  key: string;
  value: any;
  description: string | null;
  updated_at: string;
}

interface UsePlatformSettingsReturn {
  settings: PlatformSetting[];
  loading: boolean;
  isFeatureEnabled: (featureKey: string) => boolean;
  updateSetting: (key: string, value: any) => Promise<boolean>;
  refetch: () => Promise<void>;
}

export function usePlatformSettings(): UsePlatformSettingsReturn {
  const [settings, setSettings] = useState<PlatformSetting[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('platform_settings')
        .select('*');

      if (error) {
        console.error('[usePlatformSettings] Error fetching settings:', error);
        return;
      }

      setSettings(data || []);
    } catch (err) {
      console.error('[usePlatformSettings] Unexpected error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();

    // Subscribe to real-time changes
    const channel = supabase
      .channel('platform-settings-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'platform_settings' },
        () => {
          console.log('[usePlatformSettings] Settings changed, refetching...');
          fetchSettings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchSettings]);

  const isFeatureEnabled = useCallback((featureKey: string): boolean => {
    // During loading, assume features are enabled to avoid flash
    if (loading) return true;
    
    const setting = settings.find(s => s.key === featureKey);
    if (!setting) {
      // If no setting found, default to enabled
      return true;
    }
    
    return setting.value?.enabled === true;
  }, [settings, loading]);

  const updateSetting = useCallback(async (key: string, value: any): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('platform_settings')
        .update({ 
          value,
          updated_at: new Date().toISOString()
        })
        .eq('key', key);

      if (error) {
        console.error('[usePlatformSettings] Error updating setting:', error);
        toast.error('Erro ao atualizar configuração');
        return false;
      }

      // Refetch to update local state
      await fetchSettings();
      return true;
    } catch (err) {
      console.error('[usePlatformSettings] Unexpected error updating:', err);
      toast.error('Erro ao atualizar configuração');
      return false;
    }
  }, [fetchSettings]);

  return {
    settings,
    loading,
    isFeatureEnabled,
    updateSetting,
    refetch: fetchSettings
  };
}
