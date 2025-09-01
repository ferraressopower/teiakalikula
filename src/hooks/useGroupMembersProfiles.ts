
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
    console.log('[useGroupMembersProfiles] Fetching members for group:', groupId);
    setLoading(true);

    // 1) Buscar membros no group_members (ordenados por joined_at desc)
    const { data: membersData, error: membersError } = await supabase
      .from('group_members')
      .select('id, user_id')
      .eq('group_id', groupId)
      .order('joined_at', { ascending: false });

    if (membersError) {
      console.error('Error fetching group members:', membersError);
      setMembers([]);
      setLoading(false);
      return;
    }

    const userIds = (membersData || []).map((m) => m.user_id);
    if (!userIds.length) {
      setMembers([]);
      setLoading(false);
      return;
    }

    // 2) Buscar perfis dos user_ids (display_name, avatar_url)
    const { data: profilesData, error: profilesError } = await supabase
      .from('profiles')
      .select('user_id, display_name, avatar_url')
      .in('user_id', userIds);

    if (profilesError) {
      console.error('Error fetching profiles for group members:', profilesError);
      setMembers([]);
      setLoading(false);
      return;
    }

    const profilesByUserId = new Map(
      (profilesData || []).map((p) => [p.user_id, p])
    );

    const formattedMembers: GroupMemberProfile[] = (membersData || []).map((member) => {
      const profile = profilesByUserId.get(member.user_id);
      return {
        id: member.id,
        user_id: member.user_id,
        display_name: profile?.display_name || 'Usuário',
        avatar_url: profile?.avatar_url ?? null,
      };
    });

    setMembers(formattedMembers);
    setLoading(false);
  };

  useEffect(() => {
    if (!groupId) return;
    fetchMembers();

    // Subscribe to real-time changes on group_members table for this group
    const channel = supabase
      .channel(`group-${groupId}-members`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'group_members',
          filter: `group_id=eq.${groupId}`,
        },
        (payload) => {
          console.log('[useGroupMembersProfiles] realtime change:', payload);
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
    loading,
  };
}
