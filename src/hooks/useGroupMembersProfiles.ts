
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface GroupMemberProfile {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url?: string | null;
}

export function useGroupMembersProfiles(groupId?: string) {
  const [members, setMembers] = useState<GroupMemberProfile[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchGroupMembers = async () => {
    if (!groupId) return;

    try {
      setLoading(true);
      console.log('Fetching group members for group:', groupId);

      // 1) Buscar membros do grupo
      const { data: groupMembers, error: membersError } = await supabase
        .from('group_members')
        .select('id, user_id')
        .eq('group_id', groupId);

      if (membersError) throw membersError;
      console.log('Group members:', groupMembers);

      const userIds = Array.from(new Set((groupMembers ?? []).map((m: any) => m.user_id)));
      console.log('User IDs:', userIds);
      
      if (userIds.length === 0) {
        console.log('No members found');
        setMembers([]);
        return;
      }

      // 2) Buscar perfis dos membros
      const { data: profiles, error: profError } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url')
        .in('user_id', userIds);

      if (profError) throw profError;
      console.log('Member profiles:', profiles);

      const profileMap = new Map<string, any>((profiles ?? []).map((p: any) => [p.user_id, p]));

      const memberProfiles: GroupMemberProfile[] = (groupMembers ?? []).map((member: any) => {
        const p = profileMap.get(member.user_id);
        return {
          id: member.id,
          user_id: member.user_id,
          display_name: p?.display_name || 'Usuário',
          avatar_url: p?.avatar_url || null,
        };
      });

      console.log('Final group members:', memberProfiles);
      setMembers(memberProfiles);
    } catch (err) {
      console.error('Error fetching group members:', err);
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroupMembers();
  }, [groupId]);

  // Set up real-time subscription for group members
  useEffect(() => {
    if (!groupId) return;

    const channel = supabase
      .channel(`group-members-${groupId}`)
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
          fetchGroupMembers();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [groupId]);

  return {
    members,
    loading,
    refetch: fetchGroupMembers,
  };
}
