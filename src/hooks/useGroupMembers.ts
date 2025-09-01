
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface GroupMemberCount {
  group_id: string;
  member_count: number;
}

export function useGroupMembers() {
  const [memberCounts, setMemberCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  // Fetch all member counts
  const fetchMemberCounts = async () => {
    try {
      console.log('[useGroupMembers] Fetching member counts...');
      
      // Buscar todos os grupos primeiro
      const { data: groups, error: groupsError } = await supabase
        .from('groups')
        .select('id');

      if (groupsError) {
        console.error('Error fetching groups:', groupsError);
        throw groupsError;
      }

      // Para cada grupo, contar os membros
      const counts: Record<string, number> = {};
      
      if (groups) {
        for (const group of groups) {
          const { data: members, error: membersError } = await supabase
            .from('group_members')
            .select('id')
            .eq('group_id', group.id);

          if (membersError) {
            console.error(`Error fetching members for group ${group.id}:`, membersError);
            counts[group.id] = 0;
          } else {
            counts[group.id] = members?.length || 0;
            console.log(`[useGroupMembers] Group ${group.id} has ${counts[group.id]} members`);
          }
        }
      }

      console.log('[useGroupMembers] Final member counts:', counts);
      setMemberCounts(counts);
    } catch (error) {
      console.error('Error fetching member counts:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get member count for specific group
  const getMemberCount = (groupId: string): number => {
    const count = memberCounts[groupId] || 0;
    console.log(`[useGroupMembers] Getting count for group ${groupId}:`, count);
    return count;
  };

  // Set up real-time subscription
  useEffect(() => {
    fetchMemberCounts();

    // Subscribe to real-time changes on group_members table
    const channel = supabase
      .channel('group-members-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'group_members'
        },
        (payload) => {
          console.log('[useGroupMembers] Real-time group member change:', payload);
          // Refetch counts when members join/leave
          fetchMemberCounts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return {
    memberCounts,
    getMemberCount,
    loading
  };
}
