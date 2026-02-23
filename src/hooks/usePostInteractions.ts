import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useGameActions } from './useGameActions';
import { useMentions } from './useMentions';
import { trackEvent } from '@/utils/adminEventTracker';

export interface PostLike {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
}

export interface PostComment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  profiles?: {
    display_name: string | null;
    avatar_url: string | null;
    gamification_level: number;
  };
}

export function usePostInteractions(postId: string) {
  const [likes, setLikes] = useState<PostLike[]>([]);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [isLiked, setIsLiked] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { actions } = useGameActions();
  const { processMentions } = useMentions();

  // Fetch likes for the post
  const fetchLikes = async () => {
    try {
      const { data, error } = await supabase
        .from('post_likes')
        .select('*')
        .eq('post_id', postId);

      if (error) throw error;
      setLikes(data || []);
      
      if (user) {
        setIsLiked(data?.some(like => like.user_id === user.id) || false);
      }
    } catch (error) {
      console.error('Error fetching likes:', error);
    }
  };

  // Fetch comments for the post
  const fetchComments = async () => {
    try {
      // First get comments
      const { data: commentsData, error: commentsError } = await supabase
        .from('post_comments')
        .select('*')
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (commentsError) throw commentsError;

      if (!commentsData || commentsData.length === 0) {
        setComments([]);
        return;
      }

      // Get unique user IDs from comments
      const userIds = [...new Set(commentsData.map(comment => comment.user_id))];
      
      // Fetch profiles for these users
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url, gamification_level')
        .in('user_id', userIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
      }

      // Create a map of profiles by user_id
      const profilesMap = new Map(
        profilesData?.map(profile => [profile.user_id, profile]) || []
      );

      // Combine comments with profile data
      const commentsWithProfiles = commentsData.map(comment => ({
        ...comment,
        profiles: profilesMap.get(comment.user_id)
      }));

      setComments(commentsWithProfiles);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  // Toggle like
  const toggleLike = async () => {
    if (!user) {
      toast.error('Você precisa estar logado para curtir');
      return;
    }

    try {
      if (isLiked) {
        // Remove like
        const { error } = await supabase
          .from('post_likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id);

        if (error) throw error;
        setIsLiked(false);
        setLikes(prev => prev.filter(like => like.user_id !== user.id));
      } else {
        // Add like
        const { error } = await supabase
          .from('post_likes')
          .insert([{
            post_id: postId,
            user_id: user.id
          }]);

        if (error) throw error;
        
        // Track the like action for gamification
        await actions.likePost(postId);
        
        setIsLiked(true);
        await fetchLikes(); // Refresh to get the new like with full data
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      toast.error('Erro ao curtir post');
    }
  };

  // Add comment with optimistic update
  const addComment = async (content: string) => {
    if (!user) {
      toast.error('Você precisa estar logado para comentar');
      return;
    }

    if (!content.trim()) {
      toast.error('Comentário não pode estar vazio');
      return;
    }

    // Get user profile for optimistic update
    const { data: userProfile } = await supabase
      .from('profiles')
      .select('display_name, avatar_url, gamification_level')
      .eq('user_id', user.id)
      .single();

    // Optimistic update - add comment immediately to UI
    const tempComment: PostComment = {
      id: `temp-${Date.now()}`,
      post_id: postId,
      user_id: user.id,
      content: content.trim(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      profiles: userProfile || {
        display_name: user.email?.split('@')[0] || 'Usuário',
        avatar_url: null,
        gamification_level: 1
      }
    };

    setComments(prev => [...prev, tempComment]);

    try {
      const { data, error } = await supabase
        .from('post_comments')
        .insert([{
          post_id: postId,
          user_id: user.id,
          content: content.trim()
        }])
        .select()
        .single();

      if (error) throw error;
      
      // Track the comment action for gamification
      await actions.commentPost(postId);

      // Track event for automations
      trackEvent('comment_created', { post_id: postId, comment_id: data.id });
      
      // Process mentions in the comment
      await processMentions(content.trim(), {
        type: 'comment',
        postId: postId,
        commentId: data.id,
        authorName: userProfile?.display_name || user.email?.split('@')[0] || 'Usuário'
      });
      
      // Replace temp comment with real one
      setComments(prev => 
        prev.map(comment => 
          comment.id === tempComment.id 
            ? { ...data, profiles: tempComment.profiles }
            : comment
        )
      );
      
      toast.success('Comentário adicionado!');
    } catch (error) {
      console.error('Error adding comment:', error);
      // Remove temp comment on error
      setComments(prev => prev.filter(comment => comment.id !== tempComment.id));
      toast.error('Erro ao adicionar comentário');
    }
  };

  // Delete comment
  const deleteComment = async (commentId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('post_comments')
        .delete()
        .eq('id', commentId)
        .eq('user_id', user.id);

      if (error) throw error;
      
      setComments(prev => prev.filter(comment => comment.id !== commentId));
      toast.success('Comentário removido!');
    } catch (error) {
      console.error('Error deleting comment:', error);
      toast.error('Erro ao remover comentário');
    }
  };

  // Set up real-time subscriptions
  useEffect(() => {
    if (!postId) return;

    fetchLikes();
    fetchComments();
    setLoading(false);

    // Subscribe to likes changes
    const likesChannel = supabase
      .channel(`post_likes_${postId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'post_likes',
          filter: `post_id=eq.${postId}`
        },
        () => {
          fetchLikes();
        }
      )
      .subscribe();

    // Subscribe to comments changes
    const commentsChannel = supabase
      .channel(`post_comments_${postId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'post_comments',
          filter: `post_id=eq.${postId}`
        },
        () => {
          fetchComments();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(likesChannel);
      supabase.removeChannel(commentsChannel);
    };
  }, [postId, user]);

  return {
    likes,
    comments,
    isLiked,
    loading,
    likesCount: likes.length,
    commentsCount: comments.length,
    toggleLike,
    addComment,
    deleteComment,
    refetch: () => {
      fetchLikes();
      fetchComments();
    }
  };
}