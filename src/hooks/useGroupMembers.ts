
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
      const { data, error } = await supabase
        .from('group_members')
        .select('group_id')
        .order('group_id');

      if (error) throw error;

      // Count members per group
      const counts: Record<string, number> = {};
      data?.forEach(member => {
        counts[member.group_id] = (counts[member.group_id] || 0) + 1;
      });

      setMemberCounts(counts);
    } catch (error) {
      console.error('Error fetching member counts:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get member count for specific group
  const getMemberCount = (groupId: string): number => {
    return memberCounts[groupId] || 0;
  };

  // Set up real-time subscription for all group members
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
          console.log('Group member change:', payload);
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
