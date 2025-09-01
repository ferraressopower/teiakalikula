
import React, { useEffect } from 'react';
import { CreatePost } from './CreatePost';
import { PostCard } from './PostCard';
import { usePosts } from '@/hooks/usePosts';
import { useRealGroupNotifications } from '@/hooks/useRealGroupNotifications';
import { useLocation } from 'react-router-dom';

export function MainFeed() {
  const { posts, loading } = usePosts();
  const { markGroupAsRead } = useRealGroupNotifications();
  const location = useLocation();

  // Marcar feed geral como lido quando estiver na página inicial
  useEffect(() => {
    if (location.pathname === '/') {
      markGroupAsRead(null);
    }
  }, [location.pathname, markGroupAsRead]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-pulse text-muted-foreground">Carregando posts...</div>
      </div>
    );
  }

  // Filtrar posts do feed geral (sem groupId)
  const generalFeedPosts = posts.filter(post => !post.groupId);

  return (
    <div className="space-y-6">
      <CreatePost />
      
      <div className="space-y-4">
        {generalFeedPosts.length > 0 ? (
          generalFeedPosts.map((post) => (
            <PostCard 
              key={post.id}
              id={post.id}
              authorUserId={post.authorUserId}
              author={post.author}
              content={post.content}
              engagement={post.engagement}
              timestamp={post.timestamp}
              group={post.group}
              featured={post.featured}
              isPinned={post.isPinned}
            />
          ))
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl opacity-20 mb-4">📝</div>
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">
              Nenhum post ainda
            </h3>
            <p className="text-muted-foreground">
              Seja o primeiro a compartilhar algo interessante!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
