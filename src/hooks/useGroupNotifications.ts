import { useState, useEffect } from 'react';
import { usePosts } from '@/hooks/usePosts';

interface GroupNotification {
  groupId: string | null;
  hasUnread: boolean;
  lastVisited: number;
}

export const useGroupNotifications = () => {
  const { posts } = usePosts();
  const [notifications, setNotifications] = useState<GroupNotification[]>([]);
  const [lastVisitedGroups, setLastVisitedGroups] = useState<Record<string, number>>({});

  // Inicializar com timestamp atual para evitar notificações falsas
  useEffect(() => {
    const now = Date.now();
    const initialVisited: Record<string, number> = {};
    
    // Marcar todos os grupos como visitados na inicialização
    posts.forEach(post => {
      const groupKey = post.groupId?.toString() || 'general';
      if (!initialVisited[groupKey]) {
        initialVisited[groupKey] = now;
      }
    });
    
    setLastVisitedGroups(initialVisited);
  }, []);

  // Atualizar notificações quando há novos posts
  useEffect(() => {
    const groupNotifications: Record<string, GroupNotification> = {};

    posts.forEach(post => {
      const groupKey = post.groupId?.toString() || 'general';
      const lastVisited = lastVisitedGroups[groupKey] || 0;
      
      // Verificar se o post é mais recente que a última visita
      const postTime = post.id ? parseInt(post.id) : Date.now();
      const hasUnread = postTime > lastVisited;

      if (!groupNotifications[groupKey]) {
        groupNotifications[groupKey] = {
          groupId: post.groupId || null,
          hasUnread: false,
          lastVisited
        };
      }

      if (hasUnread) {
        groupNotifications[groupKey].hasUnread = true;
      }
    });

    setNotifications(Object.values(groupNotifications));
  }, [posts, lastVisitedGroups]);

  const markGroupAsRead = (groupId: string | null) => {
    const groupKey = groupId?.toString() || 'general';
    const now = Date.now();
    
    setLastVisitedGroups(prev => ({
      ...prev,
      [groupKey]: now
    }));
  };

  const hasUnreadPosts = (groupId: string | null): boolean => {
    return notifications.find(n => n.groupId === groupId)?.hasUnread || false;
  };

  return {
    hasUnreadPosts,
    markGroupAsRead,
    notifications
  };
};