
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
  const [latestPostByGroup, setLatestPostByGroup] = useState<Record<string, string>>({});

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

  // Buscar último post por grupo no Supabase
  const fetchLatestForGroup = async (groupId: string | null) => {
    const query = supabase
      .from('posts')
      .select('created_at');

    const finalQuery = groupId
      ? query.eq('group_id', groupId)
      : query.is('group_id', null);

    const { data } = await finalQuery
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const createdAt = data?.created_at as string | undefined;
    const groupKey = groupId || 'general';

    if (createdAt) {
      // Ensure ISO string
      const iso = new Date(createdAt).toISOString();
      setLatestPostByGroup(prev => ({
        ...prev,
        [groupKey]: iso,
      }));
    } else {
      // No posts yet for this group
      setLatestPostByGroup(prev => ({
        ...prev,
        [groupKey]: '',
      }));
    }
  };

  // Buscar últimos posts para todos os grupos presentes nos posts carregados
  const fetchLatestForAllGroups = async () => {
    const uniqueGroups = Array.from(
      new Set(posts.map(p => (p.groupId || 'general')))
    );
    await Promise.all(
      uniqueGroups.map(groupKey => fetchLatestForGroup(groupKey === 'general' ? null : groupKey))
    );
  };

  // Marcar grupo como lido
  const markGroupAsRead = async (groupId: string | null) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const groupKey = groupId || 'general';
    const now = new Date().toISOString();

    // Upsert na tabela group_last_visits somente para grupos reais (não 'general')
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

  // Verificar se há posts não lidos usando timestamps reais do banco
  const hasUnreadPosts = (groupId: string | null): boolean => {
    const groupKey = groupId || 'general';
    const lastVisited = lastVisits[groupKey];
    const latest = latestPostByGroup[groupKey];

    if (!latest) {
      // Sem posts para este grupo -> nada não lido
      return false;
    }

    // Se nunca visitou e existe post, há não lidos
    if (!lastVisited) return true;

    // Comparação de ISO strings é válida
    return latest > lastVisited;
  };

  // Atualizar notificações quando posts, visitas ou últimos posts mudam
  useEffect(() => {
    // Descobrir grupos a partir dos posts carregados
    const groupNotifications: Record<string, GroupNotification> = {};
    const seenGroups = new Set<string>();

    posts.forEach(post => {
      const groupKey = post.groupId?.toString() || 'general';
      if (seenGroups.has(groupKey)) return;
      seenGroups.add(groupKey);

      groupNotifications[groupKey] = {
        groupId: post.groupId || null,
        hasUnread: hasUnreadPosts(post.groupId || null),
        lastVisited: lastVisits[groupKey] || null
      };
    });

    setNotifications(Object.values(groupNotifications));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posts, lastVisits, latestPostByGroup]);

  // Buscar visitas e últimos posts na inicialização e quando a lista de grupos muda
  useEffect(() => {
    fetchLastVisits();
  }, []);

  useEffect(() => {
    if (!posts.length) return;
    fetchLatestForAllGroups();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posts]);

  // Realtime: atualizar o último post por grupo quando novos posts forem inseridos
  useEffect(() => {
    const channel = supabase
      .channel('posts_latest_notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'posts' },
        (payload: any) => {
          const groupId = payload.new?.group_id || null;
          const groupKey = groupId || 'general';
          const createdAt = payload.new?.created_at as string | undefined;
          if (createdAt) {
            const iso = new Date(createdAt).toISOString();
            setLatestPostByGroup(prev => ({
              ...prev,
              [groupKey]: iso
            }));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return {
    hasUnreadPosts,
    markGroupAsRead,
    notifications
  };
};
