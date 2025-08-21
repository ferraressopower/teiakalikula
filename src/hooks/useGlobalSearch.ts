
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface SearchResult {
  type: 'post' | 'comment' | 'group' | 'user';
  id: string;
  title: string;
  content: string;
  avatar_url?: string;
  created_at: string;
  user_id: string;
  group_id?: string;
  display_name: string;
}

export function useGlobalSearch(searchTerm: string, enabled = true) {
  const { data: results = [], isLoading, error } = useQuery({
    queryKey: ['global-search', searchTerm],
    queryFn: async () => {
      if (!searchTerm || searchTerm.trim().length < 2) {
        return [];
      }

      const { data, error } = await supabase
        .rpc('global_search', { search_term: searchTerm.trim() });

      if (error) {
        console.error('Search error:', error);
        throw error;
      }

      return data as SearchResult[];
    },
    enabled: enabled && searchTerm.trim().length >= 2,
  });

  return {
    results,
    isLoading,
    error,
  };
}
