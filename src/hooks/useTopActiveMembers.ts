
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface TopActiveMember {
  user_id: string;
  display_name: string;
  avatar_url?: string;
  total_interactions: number;
  posts_created: number;
  comments_made: number;
  likes_given: number;
  rank: number;
}

export function useTopActiveMembers() {
  const [topMembers, setTopMembers] = useState<TopActiveMember[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTopActiveMembers = async () => {
    try {
      console.log('🔍 Buscando membros mais ativos dos últimos 7 dias...');
      
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      // Buscar posts criados nos últimos 7 dias
      const { data: recentPosts, error: postsError } = await supabase
        .from('posts')
        .select('user_id')
        .gte('created_at', sevenDaysAgo.toISOString());

      if (postsError) {
        console.error('❌ Erro ao buscar posts recentes:', postsError);
        return;
      }

      // Buscar comentários feitos nos últimos 7 dias
      const { data: recentComments, error: commentsError } = await supabase
        .from('post_comments')
        .select('user_id')
        .gte('created_at', sevenDaysAgo.toISOString());

      if (commentsError) {
        console.error('❌ Erro ao buscar comentários recentes:', commentsError);
        return;
      }

      // Buscar likes dados nos últimos 7 dias
      const { data: recentLikes, error: likesError } = await supabase
        .from('post_likes')
        .select('user_id')
        .gte('created_at', sevenDaysAgo.toISOString());

      if (likesError) {
        console.error('❌ Erro ao buscar likes recentes:', likesError);
        return;
      }

      // Contar interações por usuário
      const userInteractions = new Map<string, {
        posts: number;
        comments: number;
        likes: number;
      }>();

      // Contar posts
      recentPosts?.forEach(post => {
        const current = userInteractions.get(post.user_id) || { posts: 0, comments: 0, likes: 0 };
        current.posts += 1;
        userInteractions.set(post.user_id, current);
      });

      // Contar comentários
      recentComments?.forEach(comment => {
        const current = userInteractions.get(comment.user_id) || { posts: 0, comments: 0, likes: 0 };
        current.comments += 1;
        userInteractions.set(comment.user_id, current);
      });

      // Contar likes
      recentLikes?.forEach(like => {
        const current = userInteractions.get(like.user_id) || { posts: 0, comments: 0, likes: 0 };
        current.likes += 1;
        userInteractions.set(like.user_id, current);
      });

      // Buscar perfis dos usuários mais ativos
      const userIds = Array.from(userInteractions.keys());
      
      if (userIds.length === 0) {
        console.log('📊 Nenhuma atividade encontrada nos últimos 7 dias');
        setTopMembers([]);
        return;
      }

      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url')
        .in('user_id', userIds);

      if (profilesError) {
        console.error('❌ Erro ao buscar perfis:', profilesError);
        return;
      }

      // Calcular membros mais ativos
      const membersWithInteractions = profiles?.map(profile => {
        const interactions = userInteractions.get(profile.user_id) || { posts: 0, comments: 0, likes: 0 };
        const totalInteractions = interactions.posts + interactions.comments + interactions.likes;
        
        return {
          user_id: profile.user_id,
          display_name: profile.display_name || 'Usuário',
          avatar_url: profile.avatar_url,
          total_interactions: totalInteractions,
          posts_created: interactions.posts,
          comments_made: interactions.comments,
          likes_given: interactions.likes,
          rank: 0 // será definido após ordenação
        };
      }) || [];

      // Ordenar por total de interações e adicionar ranking
      const sortedMembers = membersWithInteractions
        .sort((a, b) => b.total_interactions - a.total_interactions)
        .slice(0, 3) // Top 3 apenas
        .map((member, index) => ({
          ...member,
          rank: index + 1
        }));

      console.log('🏆 Top 3 membros mais ativos:', sortedMembers);
      setTopMembers(sortedMembers);
    } catch (error) {
      console.error('💥 Erro ao buscar membros mais ativos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopActiveMembers();

    // Set up real-time subscriptions para atualizações automáticas
    const postsChannel = supabase
      .channel('top-members-posts')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => {
        console.log('📝 Novo post detectado, atualizando ranking...');
        fetchTopActiveMembers();
      })
      .subscribe();

    const commentsChannel = supabase
      .channel('top-members-comments')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'post_comments' }, () => {
        console.log('💬 Novo comentário detectado, atualizando ranking...');
        fetchTopActiveMembers();
      })
      .subscribe();

    const likesChannel = supabase
      .channel('top-members-likes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'post_likes' }, () => {
        console.log('❤️ Novo like detectado, atualizando ranking...');
        fetchTopActiveMembers();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(postsChannel);
      supabase.removeChannel(commentsChannel);
      supabase.removeChannel(likesChannel);
    };
  }, []);

  return {
    topMembers,
    loading,
    refreshTopMembers: fetchTopActiveMembers
  };
}
