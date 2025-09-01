
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface GroupMemberProfile {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url?: string | null;
}

export function useGroupMembersProfiles(groupId: string) {
  const [members, setMembers] = useState<GroupMemberProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMembers = async () => {
    try {
      const { data, error } = await supabase
        .from('group_members')
        .select(`
          id,
          user_id,
          profiles!inner (
            display_name,
            avatar_url
          )
        `)
        .eq('group_id', groupId)
        .order('joined_at', { ascending: false });

      if (error) throw error;

      const formattedMembers: GroupMemberProfile[] = data?.map(member => ({
        id: member.id,
        user_id: member.user_id,
        display_name: (member.profiles as any).display_name || 'Usuário',
        avatar_url: (member.profiles as any).avatar_url
      })) || [];

      setMembers(formattedMembers);
    } catch (error) {
      console.error('Error fetching group members:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();

    // Subscribe to real-time changes on group_members table
    const channel = supabase
      .channel(`group-${groupId}-members`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'group_members',
          filter: `group_id=eq.${groupId}`
        },
        (payload) => {
          console.log('Group member change:', payload);
          // Refetch members when someone joins/leaves
          fetchMembers();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [groupId]);

  return {
    members,
    loading
  };
}
