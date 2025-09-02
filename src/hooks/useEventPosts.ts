
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useGameActions } from './useGameActions';

// Simple interface to avoid type complexity
interface SimplePost {
  id: string;
  authorUserId: string;
  author: {
    name: string;
    avatar: string;
    level: number;
    badge?: string;
  };
  content: {
    text: string;
    type: string;
    image?: string;
    video?: string;
    videoUrl?: string;
    embedUrl?: string;
    poll?: any;
    link?: any;
  };
  engagement: {
    likes: number;
    comments: number;
    shares: number;
    isLiked: boolean;
    isBookmarked: boolean;
  };
  timestamp: string;
  group: string;
  groupId?: string | null;
  featured?: boolean;
  isPinned?: boolean;
  pinnedAt?: string;
}

export function useEventPosts(eventId: string) {
  const [eventPosts, setEventPosts] = useState<SimplePost[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { actions } = useGameActions();

  // Simplified converter to avoid deep type instantiation
  const convertDbPostToPost = (dbPost: any): SimplePost => {
    const userProfile = dbPost.profiles || {};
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
        text: dbPost.content_text || '',
        type: dbPost.content_type || 'text',
        image: dbPost.content_image || undefined,
        video: dbPost.content_video || undefined,
        videoUrl: dbPost.content_video_url || undefined,
        embedUrl: dbPost.content_embed_url || undefined,
        poll: dbPost.content_poll || undefined,
        link: dbPost.content_link || undefined,
      },
      engagement: {
        likes: dbPost.likes_count || 0,
        comments: dbPost.comments_count || 0,
        shares: dbPost.shares_count || 0,
        isLiked: false,
        isBookmarked: false,
      },
      timestamp: formatTimestamp(dbPost.created_at),
      group: 'Feed do Evento',
      groupId: eventId,
      featured: dbPost.is_featured || false,
      isPinned: dbPost.is_pinned || false,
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

  const fetchEventPosts = async () => {
    if (!eventId) return;

    try {
      setLoading(true);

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

      const userIds = [...new Set(postsData.map(post => post.user_id))];

      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url, gamification_level, gamification_points')
        .in('user_id', userIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
      }

      const profilesMap = new Map(
        (profilesData || []).map(profile => [profile.user_id, profile])
      );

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

  const createEventPost = async (postData: any) => {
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
        event_id: eventId,
        group_name: 'Feed do Evento',
        is_featured: postData.featured || false,
        is_pinned: postData.isPinned || false,
      };

      const { data, error } = await supabase.from('posts').insert(insertData).select().single();
      if (error) throw error;

      try {
        await supabase.rpc('create_activity', {
          p_user_id: user.id,
          p_activity_type: 'post',
          p_action_text: 'publicou no evento',
          p_target_text:
            postData.content.text && postData.content.text.length > 50
              ? `${postData.content.text.substring(0, 50)}...`
              : postData.content.text || '',
          p_target_id: data.id,
          p_target_type: 'post',
        });
      } catch (activityError) {
        console.error('Error creating activity:', activityError);
      }

      await actions.createPost({
        content_type: postData.content.type,
        has_image: !!postData.content.image,
        has_video: !!postData.content.video,
        group_id: eventId,
      });

      toast.success('Post criado com sucesso!');
      await fetchEventPosts();
    } catch (error) {
      console.error('Error creating event post:', error);
      toast.error('Erro ao criar post');
    }
  };

  useEffect(() => {
    if (!user || !eventId) return;

    fetchEventPosts();

    const channel = supabase
      .channel(`event_posts_${eventId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'posts', filter: `event_id=eq.${eventId}` },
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
