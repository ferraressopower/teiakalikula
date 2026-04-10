
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Post } from '@/contexts/PostContext';
import { useGameActions } from './useGameActions';
import { useMentions } from './useMentions';
import { trackEvent } from '@/utils/adminEventTracker';

export interface DbPost {
  id: string;
  user_id: string;
  profiles?: {
    display_name: string | null;
    avatar_url: string | null;
    gamification_level: number;
    gamification_points: number;
  } | null;
  content_text: string;
  content_type: string;
  content_image: string | null;
  content_video: string | null;
  content_video_url: string | null;
  content_embed_url: string | null;
  content_poll: any;
  content_link: any;
  group_id: string | null; // Change to string to match database UUID
  group_name: string | null;
  is_featured: boolean;
  is_pinned: boolean;
  pinned_at?: string | null;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  created_at: string;
  updated_at: string;
}

export function usePosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { actions } = useGameActions();
  const { processMentions } = useMentions();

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
        isBookmarked: false, // TODO: implementar sistema de favoritos
      },
      timestamp: formatTimestamp(dbPost.created_at),
      group: dbPost.group_name || 'Feed Geral',
      groupId: dbPost.group_id || null, // Keep as string UUID for frontend
      featured: dbPost.is_featured,
      isPinned: dbPost.is_pinned,
      pinnedAt: dbPost.pinned_at || (dbPost.is_pinned ? dbPost.updated_at : undefined),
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

  // Buscar posts
  const fetchPosts = async () => {
    try {
      // First, fetch posts without joining profiles
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('id, user_id, content_text, content_type, content_image, content_video, content_video_url, content_embed_url, content_poll, content_link, group_id, group_name, is_featured, is_pinned, pinned_at, likes_count, comments_count, shares_count, created_at, updated_at')
        .order('created_at', { ascending: false })
        .limit(30);

      if (postsError) throw postsError;

      if (!postsData || postsData.length === 0) {
        setPosts([]);
        return;
      }

      // If user is logged in, fetch their group memberships for filtering
      let userGroupIds: string[] = [];
      if (user) {
        const { data: membershipData, error: membershipError } = await supabase
          .from('group_members')
          .select('group_id')
          .eq('user_id', user.id);

        if (membershipError) {
          console.error('Error fetching user group memberships:', membershipError);
        } else {
          userGroupIds = membershipData?.map(m => m.group_id) || [];
        }
      }

      // Filter posts based on group membership
      let filteredPosts = postsData;
      if (user) {
        filteredPosts = postsData.filter(post => {
          // Always show posts from Feed Geral (group_id is null)
          if (!post.group_id) return true;
          
          // Always show user's own posts
          if (post.user_id === user.id) return true;
          
          // Show group posts only if user is a member of that group
          return userGroupIds.includes(post.group_id as unknown as string);
        });
      }

      // Get unique user IDs from filtered posts
      const userIds = [...new Set(filteredPosts.map(post => post.user_id))];
      
      // Fetch profiles for these users
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url, gamification_level, gamification_points')
        .in('user_id', userIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        // Continue without profiles if needed
      }

      // Create a map of profiles by user_id
      const profilesMap = new Map(
        profilesData?.map(profile => [profile.user_id, profile]) || []
      );

      // Convert posts with profile data
      const convertedPosts = filteredPosts.map(post => {
        const profile = profilesMap.get(post.user_id);
        return convertDbPostToPost({ ...post, group_id: post.group_id as unknown as string | null, profiles: profile });
      });

      setPosts(convertedPosts);
    } catch (error) {
      console.error('Erro ao carregar posts:', error);
      toast.error('Erro ao carregar posts');
    } finally {
      setLoading(false);
    }
  };

  // Criar novo post
  const createPost = async (postData: Omit<Post, 'id' | 'author' | 'engagement' | 'timestamp'>) => {
    if (!user) {
      toast.error('Você precisa estar logado para criar um post');
      return;
    }

    try {
      const insertData = {
        user_id: user.id,
        content_text: postData.content.text,
        content_type: postData.content.type,
        content_image: postData.content.image,
        content_video: postData.content.video,
        content_video_url: postData.content.videoUrl,
        content_embed_url: postData.content.embedUrl,
        content_poll: postData.content.poll,
        content_link: postData.content.link,
        group_id: postData.groupId || null, // Keep as string UUID for database
        group_name: postData.group !== 'Feed Geral' ? postData.group : null,
        is_featured: postData.featured || false,
        is_pinned: postData.isPinned || false,
      };

      const { data, error } = await supabase
        .from('posts')
        .insert(insertData as any) // Cast to avoid type issues with UUID string
        .select()
        .single();

      if (error) throw error;

      // Create activity for the post
      try {
        const activityText = postData.group && postData.group !== 'Feed Geral'
          ? `publicou no grupo ${postData.group}`
          : 'publicou no feed';
        
        await supabase.rpc('create_activity', {
          p_user_id: user.id,
          p_activity_type: 'post',
          p_action_text: activityText,
          p_target_text: postData.content.text.length > 50 
            ? `${postData.content.text.substring(0, 50)}...`
            : postData.content.text,
          p_target_id: data.id,
          p_target_type: 'post'
        });
      } catch (activityError) {
        console.error('Error creating activity:', activityError);
        // Don't throw here - post was created successfully
      }

      // Track the action for gamification
      await actions.createPost({
        content_type: postData.content.type,
        has_image: !!postData.content.image,
        has_video: !!postData.content.video,
        group_id: postData.groupId
      });

      // Track event for automations
      trackEvent('post_created', { post_id: data.id, content_type: postData.content.type, group_id: postData.groupId });

      // Process mentions in the post content
      const userProfile = await supabase
        .from('profiles')
        .select('display_name')
        .eq('user_id', user.id)
        .single();

      await processMentions(postData.content.text, {
        type: 'post',
        postId: data.id,
        authorName: userProfile?.data?.display_name || user.email?.split('@')[0] || 'Usuário'
      });

      toast.success('Post criado com sucesso!');
      // Recarregar posts após criação
      await fetchPosts();
    } catch (error) {
      console.error('Erro ao criar post:', error);
      toast.error('Erro ao criar post');
    }
  };

  // Buscar posts por grupo
  const getPostsByGroup = (groupId: string | null): Post[] => {
    return posts.filter(post => post.groupId === groupId);
  };

  // Configurar listener em tempo real
  useEffect(() => {
    if (!user) return;

    fetchPosts();

    // Configurar listener para atualizações em tempo real
    const channel = supabase
      .channel('posts_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'posts'
        },
        () => {
          // Recarregar posts apenas quando novos posts forem criados
          fetchPosts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // Editar post
  const updatePost = async (postId: string, updatedContent: string) => {
    if (!user) {
      toast.error('Você precisa estar logado para editar um post');
      return false;
    }

    try {
      const { error } = await supabase
        .from('posts')
        .update({ 
          content_text: updatedContent,
          updated_at: new Date().toISOString()
        })
        .eq('id', postId)
        .eq('user_id', user.id); // Garantir que apenas o autor pode editar

      if (error) throw error;

      toast.success('Post editado com sucesso!');
      // Recarregar posts após edição
      await fetchPosts();
      return true;
    } catch (error) {
      console.error('Erro ao editar post:', error);
      toast.error('Erro ao editar post');
      return false;
    }
  };

  // Excluir post
  const deletePost = async (postId: string, asAdmin = false) => {
    if (!user) {
      toast.error('Você precisa estar logado para excluir um post');
      return false;
    }

    try {
      let query = supabase
        .from('posts')
        .delete()
        .eq('id', postId);

      // Se não for admin, aplicar restrição de user_id
      if (!asAdmin) {
        query = query.eq('user_id', user.id);
      }

      const { error } = await query;

      if (error) throw error;

      toast.success('Post excluído com sucesso!');
      
      // Atualizar o estado local imediatamente
      setPosts(prevPosts => prevPosts.filter(post => post.id !== postId));
      
      return true;
    } catch (error) {
      console.error('Erro ao excluir post:', error);
      toast.error('Erro ao excluir post');
      return false;
    }
  };

  // Fixar/Desafixar post
  const togglePinPost = async (postId: string) => {
    if (!user) {
      toast.error('Você precisa estar logado para fixar um post');
      return false;
    }

    try {
      // Get current post to check pin status
      const { data: currentPost, error: fetchError } = await supabase
        .from('posts')
        .select('is_pinned')
        .eq('id', postId)
        .single();

      if (fetchError) throw fetchError;

      const newPinnedStatus = !currentPost.is_pinned;

      const { error } = await supabase
        .from('posts')
        .update({ 
          is_pinned: newPinnedStatus,
          pinned_at: newPinnedStatus ? new Date().toISOString() : null,
          updated_at: new Date().toISOString()
        })
        .eq('id', postId);

      if (error) throw error;

      toast.success(newPinnedStatus ? 'Post fixado com sucesso!' : 'Post desfixado com sucesso!');
      // Recarregar posts após mudança
      await fetchPosts();
      return true;
    } catch (error) {
      console.error('Erro ao alterar status de fixação do post:', error);
      toast.error('Erro ao alterar status de fixação do post');
      return false;
    }
  };

  return {
    posts,
    loading,
    createPost,
    updatePost,
    deletePost,
    togglePinPost,
    getPostsByGroup,
    getAllPosts: () => posts,
    refetch: fetchPosts,
  };
}
