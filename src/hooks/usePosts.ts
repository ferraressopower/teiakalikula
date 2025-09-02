import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Post } from '@/contexts/PostContext';
import { useGameActions } from './useGameActions';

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
  group_id: string | null;
  group_name: string | null;
  event_id: string | null; // Add support for event posts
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
        isLiked: false,
        isBookmarked: false,
      },
      timestamp: formatTimestamp(dbPost.created_at),
      group: dbPost.group_name || 'Feed Geral',
      groupId: dbPost.group_id || dbPost.event_id || null, // Support both group_id and event_id
      featured: dbPost.is_featured,
      isPinned: dbPost.is_pinned,
      pinnedAt: dbPost.pinned_at || (dbPost.is_pinned ? dbPost.updated_at : undefined),
    };
  };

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

  // Fetch posts
  const fetchPosts = async () => {
    try {
      // Fetch regular posts (excluding event posts for main feed)
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('*')
        .is('event_id', null) // Only get posts that are NOT linked to events
        .order('created_at', { ascending: false });

      if (postsError) throw postsError;

      if (!postsData || postsData.length === 0) {
        setPosts([]);
        return;
      }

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

      let filteredPosts = postsData;
      if (user) {
        filteredPosts = postsData.filter(post => {
          if (!post.group_id) return true;
          if (post.user_id === user.id) return true;
          return userGroupIds.includes(post.group_id as unknown as string);
        });
      }

      const userIds = [...new Set(filteredPosts.map(post => post.user_id))];
      
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url, gamification_level, gamification_points')
        .in('user_id', userIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
      }

      const profilesMap = new Map(
        profilesData?.map(profile => [profile.user_id, profile]) || []
      );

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

  // Create new post - updated to support event_id
  const createPost = async (postData: Omit<Post, 'id' | 'author' | 'engagement' | 'timestamp'> & { eventId?: string }) => {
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
        group_id: !postData.eventId ? (postData.groupId || null) : null, // Only set group_id if not event post
        event_id: postData.eventId || null, // Set event_id if provided
        group_name: postData.group !== 'Feed Geral' ? postData.group : null,
        is_featured: postData.featured || false,
        is_pinned: postData.isPinned || false,
      };

      const { data, error } = await supabase
        .from('posts')
        .insert(insertData as any)
        .select()
        .single();

      if (error) throw error;

      try {
        const activityText = postData.eventId 
          ? 'publicou no evento'
          : postData.group && postData.group !== 'Feed Geral'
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
      }

      await actions.createPost({
        content_type: postData.content.type,
        has_image: !!postData.content.image,
        has_video: !!postData.content.video,
        group_id: postData.groupId || postData.eventId
      });

      toast.success('Post criado com sucesso!');
      await fetchPosts();
    } catch (error) {
      console.error('Erro ao criar post:', error);
      toast.error('Erro ao criar post');
    }
  };

  const getPostsByGroup = (groupId: string | null): Post[] => {
    return posts.filter(post => post.groupId === groupId);
  };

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
        .eq('user_id', user.id);

      if (error) throw error;

      toast.success('Post editado com sucesso!');
      await fetchPosts();
      return true;
    } catch (error) {
      console.error('Erro ao editar post:', error);
      toast.error('Erro ao editar post');
      return false;
    }
  };

  const deletePost = async (postId: string) => {
    if (!user) {
      toast.error('Você precisa estar logado para excluir um post');
      return false;
    }

    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId)
        .eq('user_id', user.id);

      if (error) throw error;

      toast.success('Post excluído com sucesso!');
      await fetchPosts();
      return true;
    } catch (error) {
      console.error('Erro ao excluir post:', error);
      toast.error('Erro ao excluir post');
      return false;
    }
  };

  const togglePinPost = async (postId: string) => {
    if (!user) {
      toast.error('Você precisa estar logado para fixar um post');
      return false;
    }

    try {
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
      await fetchPosts();
      return true;
    } catch (error) {
      console.error('Erro ao alterar status de fixação do post:', error);
      toast.error('Erro ao alterar status de fixação do post');
      return false;
    }
  };

  useEffect(() => {
    if (!user) return;

    fetchPosts();

    const channel = supabase
      .channel('posts_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'posts'
        },
        () => {
          fetchPosts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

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
