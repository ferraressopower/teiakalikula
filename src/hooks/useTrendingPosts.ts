import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Post } from '@/contexts/PostContext';
import { DbPost } from './usePosts';

type TrendingPeriod = 'today' | 'week' | 'month';

export function useTrendingPosts() {
  const [trendingPosts, setTrendingPosts] = useState<Post[]>([]);
  const [topPosts, setTopPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePeriod, setActivePeriod] = useState<TrendingPeriod>('week');
  const { user } = useAuth();

  // Converter post do banco para formato do app
  const convertDbPostToPost = (dbPost: DbPost): Post => {
    const userProfile = dbPost.profiles;
    return {
      id: dbPost.id,
      authorUserId: dbPost.user_id,
      author: {
        name: userProfile?.display_name || 'Usuário',
        avatar: userProfile?.avatar_url || (userProfile?.display_name ? userProfile.display_name.charAt(0).toUpperCase() : 'U'),
        level: userProfile?.gamification_level || 1,
        badge: userProfile?.gamification_level && userProfile.gamification_level >= 10 ? 'Expert' : userProfile?.gamification_level && userProfile.gamification_level >= 5 ? 'Avançado' : undefined,
      },
      content: {
        text: dbPost.content_text,
        type: dbPost.content_type as any,
        image: dbPost.content_image || undefined,
        video: dbPost.content_video || undefined,
        videoUrl: dbPost.content_video_url || undefined,
        embedUrl: dbPost.content_embed_url || undefined,
        poll: dbPost.content_poll || undefined,
        link: dbPost.content_link || undefined,
      },
      engagement: {
        likes: dbPost.likes_count,
        comments: dbPost.comments_count,
        shares: dbPost.shares_count,
        isLiked: false, // Será carregado pelo usePostInteractions
        isBookmarked: false,
      },
      timestamp: formatTimestamp(dbPost.created_at),
      group: dbPost.group_name || 'Feed Geral',
      groupId: dbPost.group_id || null,
      featured: dbPost.is_featured,
      isPinned: dbPost.is_pinned,
    };
  };

  // Formatar timestamp relativo
  const formatTimestamp = (timestamp: string) => {
    const now = new Date();
    const postDate = new Date(timestamp);
    const diffMs = now.getTime() - postDate.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMinutes < 1) return 'agora';
    if (diffMinutes < 60) return `${diffMinutes}min`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return postDate.toLocaleDateString();
  };

  // Calcular score de engajamento
  const calculateEngagementScore = (post: DbPost) => {
    return post.likes_count + (post.comments_count * 2) + (post.shares_count * 3);
  };

  // Obter data limite baseada no período
  const getDateLimit = (period: TrendingPeriod) => {
    const now = new Date();
    switch (period) {
      case 'today':
        return new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
      case 'week':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      case 'month':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
      default:
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    }
  };

  // Buscar posts trending
  const fetchTrendingPosts = async (period: TrendingPeriod = activePeriod) => {
    try {
      setLoading(true);
      const dateLimit = getDateLimit(period);

      // Buscar posts criados no período especificado
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('*')
        .gte('created_at', dateLimit)
        .order('created_at', { ascending: false });

      if (postsError) throw postsError;

      if (!postsData || postsData.length === 0) {
        setTrendingPosts([]);
        setTopPosts([]);
        return;
      }

      // Buscar perfis dos usuários
      const userIds = [...new Set(postsData.map(post => post.user_id))];
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url, gamification_level, gamification_points')
        .in('user_id', userIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
      }

      // Criar mapa de perfis
      const profilesMap = new Map(
        profilesData?.map(profile => [profile.user_id, profile]) || []
      );

      // Adicionar perfis aos posts e calcular engajamento
      const postsWithProfiles = postsData.map(post => ({
        ...post,
        group_id: post.group_id as unknown as string | null, // Cast to match DbPost interface
        profiles: profilesMap.get(post.user_id),
        engagementScore: calculateEngagementScore(post as unknown as DbPost)
      }));

      // Ordenar por engajamento
      const sortedByEngagement = [...postsWithProfiles].sort((a, b) => b.engagementScore - a.engagementScore);

      // Top 3 posts mais engajados
      const top3 = sortedByEngagement.slice(0, 3).map(post => convertDbPostToPost(post as unknown as DbPost));
      
      // Outros posts trending (excluindo os top 3)
      const remaining = sortedByEngagement.slice(3).map(post => convertDbPostToPost(post as unknown as DbPost));

      setTopPosts(top3);
      setTrendingPosts(remaining);
    } catch (error) {
      console.error('Erro ao carregar posts trending:', error);
      toast.error('Erro ao carregar posts trending');
    } finally {
      setLoading(false);
    }
  };

  // Mudar período ativo
  const changePeriod = (period: TrendingPeriod) => {
    setActivePeriod(period);
    fetchTrendingPosts(period);
  };

  // Configurar listener em tempo real
  useEffect(() => {
    if (!user) return;

    fetchTrendingPosts();

    // Configurar listener para atualizações em tempo real
    const channel = supabase
      .channel('trending_posts_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'posts'
        },
        () => {
          // Recarregar posts quando houver mudanças
          fetchTrendingPosts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, activePeriod]);

  return {
    topPosts,
    trendingPosts,
    loading,
    activePeriod,
    changePeriod,
    refetch: () => fetchTrendingPosts(activePeriod),
  };
}