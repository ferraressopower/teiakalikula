
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Post } from '@/contexts/PostContext';
import { useGameActions } from './useGameActions';

export interface EventPost extends Post {
  eventId: string;
}

export function useEventPosts(eventId: string) {
  const [eventPosts, setEventPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { actions } = useGameActions();

  // Convert database post to frontend format
  const convertDbPostToPost = (dbPost: any): Post => {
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
        isLiked: false, // Will be loaded by usePostInteractions
        isBookmarked: false,
      },
      timestamp: formatTimestamp(dbPost.created_at),
      group: 'Feed do Evento',
      groupId: eventId,
      featured: dbPost.is_featured,
      isPinned: dbPost.is_pinned,
      pinnedAt: dbPost.pinned_at || (dbPost.is_pinned ? dbPost.updated_at : undefined),
    };
  };

  // Format timestamp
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

  // Fetch event posts
  const fetchEventPosts = async () => {
    if (!eventId) return;

    try {
      setLoading(true);

      // First check if user is registered for the event
      if (user) {
        const { data: registration, error: regError } = await supabase
          .from('event_registrations')
          .select('id')
          .eq('event_id', eventId)
          .eq('user_id', user.id)
          .single();

        if (regError && regError.code !== 'PGRST116') {
          console.error('Error checking registration:', regError);
          return;
        }

        if (!registration) {
          setEventPosts([]);
          return;
        }
      }

      // Fetch posts for this event using event_id column
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('*')
        .eq('event_id', eventId)
        .order('created_at', { ascending: false });

      if (postsError) throw postsError;

      if (!postsData || postsData.length === 0) {
        setEventPosts([]);
        return;
      }

      // Get unique user IDs from posts
      const userIds = [...new Set(postsData.map(post => post.user_id))];
      
      // Fetch profiles for these users
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url, gamification_level, gamification_points')
        .in('user_id', userIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
      }

      // Create a map of profiles by user_id
      const profilesMap = new Map(
        profilesData?.map(profile => [profile.user_id, profile]) || []
      );

      // Convert posts with profile data
      const convertedPosts = postsData.map(post => {
        const profile = profilesMap.get(post.user_id);
        return convertDbPostToPost({ ...post, profiles: profile });
      });

      setEventPosts(convertedPosts);
    } catch (error) {
      console.error('Error fetching event posts:', error);
      toast.error('Erro ao carregar posts do evento');
    } finally {
      setLoading(false);
    }
  };

  // Create event post
  const createEventPost = async (postData: Omit<Post, 'id' | 'author' | 'engagement' | 'timestamp'>) => {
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
        event_id: eventId, // Link to event
        group_name: 'Feed do Evento',
        is_featured: postData.featured || false,
        is_pinned: postData.isPinned || false,
      };

      const { data, error } = await supabase
        .from('posts')
        .insert(insertData)
        .select()
        .single();

      if (error) throw error;

      // Create activity for the post
      try {
        await supabase.rpc('create_activity', {
          p_user_id: user.id,
          p_activity_type: 'post',
          p_action_text: 'publicou no evento',
          p_target_text: postData.content.text.length > 50 
            ? `${postData.content.text.substring(0, 50)}...`
            : postData.content.text,
          p_target_id: data.id,
          p_target_type: 'post'
        });
      } catch (activityError) {
        console.error('Error creating activity:', activityError);
      }

      // Track the action for gamification
      await actions.createPost({
        content_type: postData.content.type,
        has_image: !!postData.content.image,
        has_video: !!postData.content.video,
        group_id: eventId
      });

      toast.success('Post criado com sucesso!');
      await fetchEventPosts();
    } catch (error) {
      console.error('Error creating event post:', error);
      toast.error('Erro ao criar post');
    }
  };

  // Set up real-time listener
  useEffect(() => {
    if (!user || !eventId) return;

    fetchEventPosts();

    // Set up real-time listener for posts in this event
    const channel = supabase
      .channel(`event_posts_${eventId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'posts',
          filter: `event_id=eq.${eventId}`
        },
        () => {
          fetchEventPosts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, eventId]);

  return {
    eventPosts,
    loading,
    createEventPost,
    refetch: fetchEventPosts,
  };
}
