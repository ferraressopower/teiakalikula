import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface RegisteredUser {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url: string;
}

export function useEventRegisteredUsers(eventId?: string) {
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchRegisteredUsers = async () => {
    if (!eventId) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('event_registrations')
        .select(`
          id,
          user_id,
          profiles!event_registrations_user_id_fkey (
            display_name,
            avatar_url
          )
        `)
        .eq('event_id', eventId);

      if (error) throw error;

      const users = (data || []).map((registration: any) => ({
        id: registration.id,
        user_id: registration.user_id,
        display_name: registration.profiles?.display_name || 'Usuário',
        avatar_url: registration.profiles?.avatar_url || null,
      }));

      setRegisteredUsers(users);
    } catch (err) {
      console.error('Error fetching registered users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegisteredUsers();
  }, [eventId]);

  return {
    registeredUsers,
    loading,
    refetch: fetchRegisteredUsers,
  };
}