
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { usePosts } from '@/hooks/usePosts';

interface GroupNotification {
  groupId: string | null;
  hasUnread: boolean;
  lastVisited: string | null;
}

export const useRealGroupNotifications = () => {
  const { posts } = usePosts();
  const [notifications, setNotifications] = useState<GroupNotification[]>([]);
  const [lastVisits, setLastVisits] = useState<Record<string, string>>({});

  // Buscar visitas do usuário
  const fetchLastVisits = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: visits } = await supabase
      .from('group_last_visits')
      .select('group_id, last_visited_at')
      .eq('user_id', user.id);

    if (visits) {
      const visitsMap: Record<string, string> = {};
      visits.forEach(visit => {
        const groupKey = visit.group_id || 'general';
        visitsMap[groupKey] = visit.last_visited_at;
      });
      setLastVisits(visitsMap);
    }
  };

  // Marcar grupo como lido
  const markGroupAsRead = async (groupId: string | null) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const groupKey = groupId || 'general';
    const now = new Date().toISOString();

    // Upsert na tabela group_last_visits
    if (groupId) {
      await supabase
        .from('group_last_visits')
        .upsert({
          user_id: user.id,
          group_id: groupId,
          last_visited_at: now
        });
    }

    // Atualizar estado local
    setLastVisits(prev => ({
      ...prev,
      [groupKey]: now
    }));
  };

  // Verificar se há posts não lidos
  const hasUnreadPosts = (groupId: string | null): boolean => {
    const groupKey = groupId || 'general';
    const lastVisited = lastVisits[groupKey];
    
    if (!lastVisited) return true; // Se nunca visitou, há não lidos

    // Verificar se há posts mais recentes que a última visita
    const relevantPosts = posts.filter(post => {
      const postGroupKey = post.groupId?.toString() || 'general';
      return postGroupKey === groupKey;
    });

    return relevantPosts.some(post => {
      const postCreatedAt = new Date(post.createdAt || '').toISOString();
      return postCreatedAt > lastVisited;
    });
  };

  // Atualizar notificações quando posts ou visitas mudam
  useEffect(() => {
    const groupNotifications: Record<string, GroupNotification> = {};

    posts.forEach(post => {
      const groupKey = post.groupId?.toString() || 'general';
      
      if (!groupNotifications[groupKey]) {
        groupNotifications[groupKey] = {
          groupId: post.groupId || null,
          hasUnread: hasUnreadPosts(post.groupId || null),
          lastVisited: lastVisits[groupKey] || null
        };
      }
    });

    setNotifications(Object.values(groupNotifications));
  }, [posts, lastVisits]);

  // Buscar visitas na inicialização
  useEffect(() => {
    fetchLastVisits();
  }, []);

  return {
    hasUnreadPosts,
    markGroupAsRead,
    notifications
  };
};
