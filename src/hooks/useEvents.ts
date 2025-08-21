import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface Event {
  id: string;
  title: string;
  description: string;
  date_time: string;
  location: string;
  max_participants?: number;
  created_by: string;
  created_at: string;
  updated_at: string;
  cover_image?: string;
  requirements?: string;
  details?: any;
  speaker?: string;
  slug: string;
  participants_count: number;
  is_registered?: boolean;
  participants?: Participant[];
}

export interface Participant {
  user_id: string;
  display_name: string;
  avatar_url?: string;
  registered_at: string;
}

export function useEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchEvents = async () => {
    try {
      const { data: eventsData, error } = await supabase
        .from('events')
        .select(`
          *,
          event_registrations(count)
        `)
        .gte('date_time', new Date().toISOString())
        .order('date_time', { ascending: true });

      if (error) throw error;

      // Get registration status for current user
      const eventsWithStatus = await Promise.all(
        eventsData.map(async (event: any) => {
          const participants_count = event.event_registrations[0]?.count || 0;
          
          let is_registered = false;
          if (user) {
            const { data: registration } = await supabase
              .from('event_registrations')
              .select('id')
              .eq('event_id', event.id)
              .eq('user_id', user.id)
              .single();
            
            is_registered = !!registration;
          }

          return {
            ...event,
            participants_count,
            is_registered,
            event_registrations: undefined
          };
        })
      );

      setEvents(eventsWithStatus);
    } catch (error) {
      console.error('Error fetching events:', error);
      toast({
        title: "Erro ao carregar eventos",
        description: "Não foi possível carregar os eventos.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const registerForEvent = async (eventId: string) => {
    if (!user) {
      toast({
        title: "Login necessário",
        description: "Você precisa estar logado para se inscrever em eventos.",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('event_registrations')
        .insert({
          event_id: eventId,
          user_id: user.id
        });

      if (error) throw error;

      // Update local state
      setEvents(prev => prev.map(event => 
        event.id === eventId 
          ? { 
              ...event, 
              is_registered: true, 
              participants_count: event.participants_count + 1 
            }
          : event
      ));

      toast({
        title: "Inscrição realizada!",
        description: "Você foi inscrito no evento com sucesso.",
        className: "bg-gaming-surface border-gaming-neon-green/30",
      });

      return true;
    } catch (error: any) {
      console.error('Error registering for event:', error);
      toast({
        title: "Erro na inscrição",
        description: error.message || "Não foi possível realizar a inscrição.",
        variant: "destructive",
      });
      return false;
    }
  };

  const unregisterFromEvent = async (eventId: string) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('event_registrations')
        .delete()
        .eq('event_id', eventId)
        .eq('user_id', user.id);

      if (error) throw error;

      // Update local state
      setEvents(prev => prev.map(event => 
        event.id === eventId 
          ? { 
              ...event, 
              is_registered: false, 
              participants_count: Math.max(0, event.participants_count - 1) 
            }
          : event
      ));

      toast({
        title: "Inscrição cancelada",
        description: "Sua inscrição foi cancelada com sucesso.",
      });

      return true;
    } catch (error: any) {
      console.error('Error unregistering from event:', error);
      toast({
        title: "Erro ao cancelar inscrição",
        description: error.message || "Não foi possível cancelar a inscrição.",
        variant: "destructive",
      });
      return false;
    }
  };

  useEffect(() => {
    fetchEvents();

    // Set up real-time subscription
    const eventsChannel = supabase
      .channel('events_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'events'
      }, () => {
        fetchEvents();
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'event_registrations'
      }, () => {
        fetchEvents();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(eventsChannel);
    };
  }, [user?.id]);

  return {
    events,
    loading,
    registerForEvent,
    unregisterFromEvent,
    refetch: fetchEvents
  };
}