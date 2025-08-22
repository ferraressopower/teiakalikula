import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Event, Participant } from './useEvents';

export function useEventDetails(slug: string) {
  const [event, setEvent] = useState<Event | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchEventDetails = async () => {
    try {
      console.log('Fetching event details for slug:', slug);
      
      // Fetch event details
      const { data: eventData, error: eventError } = await supabase
        .from('events')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      console.log('Event query result:', { eventData, eventError });

      if (eventError) throw eventError;
      if (!eventData) {
        // Event not found
        setEvent(null);
        setParticipants([]);
        return;
      }

      // Fetch participants
      const { data: participantsData, error: participantsError } = await supabase
        .from('event_registrations')
        .select(`
          user_id,
          registered_at,
          profiles!inner(
            display_name,
            avatar_url
          )
        `)
        .eq('event_id', eventData.id)
        .order('registered_at', { ascending: true });

      if (participantsError) throw participantsError;

      const formattedParticipants: Participant[] = participantsData.map((p: any) => ({
        user_id: p.user_id,
        display_name: p.profiles.display_name,
        avatar_url: p.profiles.avatar_url,
        registered_at: p.registered_at
      }));

      // Check if current user is registered
      const isRegistered = user ? 
        formattedParticipants.some(p => p.user_id === user.id) : 
        false;

      const eventWithDetails: Event = {
        ...eventData,
        participants_count: formattedParticipants.length,
        is_registered: isRegistered,
        participants: formattedParticipants
      };

      setEvent(eventWithDetails);
      setParticipants(formattedParticipants);
    } catch (error) {
      console.error('Error fetching event details:', error);
      setEvent(null);
    } finally {
      setLoading(false);
    }
  };

  const registerForEvent = async () => {
    if (!user || !event) return false;

    try {
      const { error } = await supabase
        .from('event_registrations')
        .insert({
          event_id: event.id,
          user_id: user.id
        });

      if (error) throw error;

      // Refresh event details
      await fetchEventDetails();
      return true;
    } catch (error) {
      console.error('Error registering for event:', error);
      return false;
    }
  };

  const unregisterFromEvent = async () => {
    if (!user || !event) return false;

    try {
      const { error } = await supabase
        .from('event_registrations')
        .delete()
        .eq('event_id', event.id)
        .eq('user_id', user.id);

      if (error) throw error;

      // Refresh event details
      await fetchEventDetails();
      return true;
    } catch (error) {
      console.error('Error unregistering from event:', error);
      return false;
    }
  };

  useEffect(() => {
    if (slug) {
      fetchEventDetails();

      // Set up real-time subscription
      const channel = supabase
        .channel(`event_${slug}_changes`)
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'event_registrations'
        }, () => {
          fetchEventDetails();
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [slug, user?.id]);

  return {
    event,
    participants,
    loading,
    registerForEvent,
    unregisterFromEvent,
    refetch: fetchEventDetails
  };
}