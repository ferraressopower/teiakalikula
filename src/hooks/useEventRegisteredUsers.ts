
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface RegisteredUser {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url?: string | null;
}

export function useEventRegisteredUsers(eventId?: string) {
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchRegisteredUsers = async () => {
    if (!eventId) return;

    try {
      setLoading(true);
      console.log('Fetching registered users for event:', eventId);

      // 1) Buscar inscrições do evento
      const { data: regs, error: regsError } = await supabase
        .from('event_registrations')
        .select('id, user_id')
        .eq('event_id', eventId);

      if (regsError) throw regsError;
      console.log('Event registrations:', regs);

      const userIds = Array.from(new Set((regs ?? []).map((r: any) => r.user_id)));
      console.log('User IDs:', userIds);
      
      if (userIds.length === 0) {
        console.log('No users found');
        setRegisteredUsers([]);
        return;
      }

      // 2) Buscar perfis dos inscritos (sem depender de FK para join)
      const { data: profiles, error: profError } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url')
        .in('user_id', userIds);

      if (profError) throw profError;
      console.log('User profiles:', profiles);

      const profileMap = new Map<string, any>((profiles ?? []).map((p: any) => [p.user_id, p]));

      const users: RegisteredUser[] = (regs ?? []).map((reg: any) => {
        const p = profileMap.get(reg.user_id);
        return {
          id: reg.id,
          user_id: reg.user_id,
          display_name: p?.display_name || 'Usuário',
          avatar_url: p?.avatar_url || null,
        };
      });

      console.log('Final registered users:', users);
      setRegisteredUsers(users);
    } catch (err) {
      console.error('Error fetching registered users:', err);
      setRegisteredUsers([]);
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
