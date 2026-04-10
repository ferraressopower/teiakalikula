import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface Event {
  id: string;
  title: string;
  description: string;
  location: string;
  date_time: string;
  max_participants?: number;
  cover_image?: string;
  requirements?: string;
  speaker?: string;
  details?: any;
  slug: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface EventRegistration {
  id: string;
  event_id: string;
  user_id: string;
  registered_at: string;
}

export function useEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchEvents = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await (supabase as any)
        .from('events')
        .select('id, title, description, location, date_time, max_participants, cover_image, requirements, speaker, details, slug, created_by, created_at, updated_at')
        .order('date_time', { ascending: true });

      if (error) throw error;

      setEvents((data || []) as Event[]);
    } catch (err) {
      console.error('Error fetching events:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  const createEvent = async (eventData: Omit<Event, 'id' | 'created_by' | 'created_at' | 'updated_at'>): Promise<Event> => {
    if (!user) throw new Error('User must be authenticated');

    try {
      const { data, error } = await (supabase as any)
        .from('events')
        .insert({
          ...eventData,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      await fetchEvents(); // Refresh the events list
      return data as Event;
    } catch (err) {
      console.error('Error creating event:', err);
      throw err;
    }
  };

  const updateEvent = async (eventId: string, eventData: Omit<Event, 'id' | 'created_by' | 'created_at' | 'updated_at'>): Promise<Event> => {
    if (!user) throw new Error('User must be authenticated');

    try {
      const { data, error } = await (supabase as any)
        .from('events')
        .update(eventData)
        .eq('id', eventId)
        .select()
        .single();

      if (error) throw error;

      await fetchEvents(); // Refresh the events list
      return data as Event;
    } catch (err) {
      console.error('Error updating event:', err);
      throw err;
    }
  };

  const deleteEvent = async (eventId: string) => {
    try {
      const { error } = await (supabase as any)
        .from('events')
        .delete()
        .eq('id', eventId);

      if (error) throw error;

      await fetchEvents(); // Refresh the events list
    } catch (err) {
      console.error('Error deleting event:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  return {
    events,
    loading,
    error,
    createEvent,
    updateEvent,
    deleteEvent,
    refetch: fetchEvents,
  };
}

export function useEventRegistrations(eventId?: string) {
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchRegistrations = async () => {
    if (!eventId) return;

    try {
      setLoading(true);
      const { data, error } = await (supabase as any)
        .from('event_registrations')
        .select('*')
        .eq('event_id', eventId);

      if (error) throw error;

      setRegistrations((data || []) as EventRegistration[]);
      
      if (user) {
        const userRegistration = data?.find(reg => reg.user_id === user.id);
        setIsRegistered(!!userRegistration);
      }
    } catch (err) {
      console.error('Error fetching registrations:', err);
    } finally {
      setLoading(false);
    }
  };

  const registerForEvent = async () => {
    if (!user || !eventId) return;

    try {
      const { error } = await (supabase as any)
        .from('event_registrations')
        .insert({
          event_id: eventId,
          user_id: user.id,
        });

      if (error) throw error;

      await fetchRegistrations();
    } catch (err) {
      console.error('Error registering for event:', err);
      throw err;
    }
  };

  const unregisterFromEvent = async () => {
    if (!user || !eventId) return;

    try {
      const { error } = await (supabase as any)
        .from('event_registrations')
        .delete()
        .eq('event_id', eventId)
        .eq('user_id', user.id);

      if (error) throw error;

      await fetchRegistrations();
    } catch (err) {
      console.error('Error unregistering from event:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, [eventId, user]);

  return {
    registrations,
    isRegistered,
    loading,
    registerForEvent,
    unregisterFromEvent,
    refetch: fetchRegistrations,
  };
}