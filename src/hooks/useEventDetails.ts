import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Event } from './useEvents';

export function useEventDetails(slug: string) {
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvent = async () => {
      if (!slug) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const { data, error } = await (supabase as any)
          .from('events')
          .select('*')
          .eq('slug', slug)
          .maybeSingle();

        if (error) throw error;

        setEvent(data as Event);
      } catch (err) {
        console.error('Error fetching event:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch event');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [slug]);

  return { event, loading, error };
}