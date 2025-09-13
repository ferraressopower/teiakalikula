import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface MentionUser {
  user_id: string;
  display_name: string;
}

export function useMentions() {
  const { user } = useAuth();

  // Extract mentions from text (e.g., @username)
  const extractMentions = (text: string): string[] => {
    const mentionRegex = /@([a-zA-Z0-9_]+)/g;
    const mentions: string[] = [];
    let match;
    
    while ((match = mentionRegex.exec(text)) !== null) {
      mentions.push(match[1].toLowerCase());
    }
    
    return [...new Set(mentions)]; // Remove duplicates
  };

  // Get users by their display names (real-time search)
  const getUsersByMentions = async (mentions: string[]): Promise<MentionUser[]> => {
    if (mentions.length === 0) return [];

    try {
      // Search for each mention individually for exact matching
      const allUsers: MentionUser[] = [];
      
      for (const mention of mentions) {
        const { data, error } = await supabase
          .from('profiles')
          .select('user_id, display_name')
          .ilike('display_name', mention)
          .limit(10);

        if (error) throw error;

        // Filter to exact matches (case insensitive)
        const exactMatches = (data || []).filter(profile => 
          profile.display_name?.toLowerCase() === mention.toLowerCase()
        );
        
        allUsers.push(...exactMatches);
      }

      // Remove duplicates
      const uniqueUsers = allUsers.filter((user, index, self) =>
        index === self.findIndex(u => u.user_id === user.user_id)
      );

      return uniqueUsers;
    } catch (error) {
      console.error('Error fetching mentioned users:', error);
      return [];
    }
  };

  // Create notifications for mentioned users
  const notifyMentionedUsers = async (
    mentionedUsers: MentionUser[],
    context: {
      type: 'post' | 'comment';
      postId?: string;
      commentId?: string;
      authorName: string;
    }
  ) => {
    if (!user?.id || mentionedUsers.length === 0) return;

    try {
      const notifications = mentionedUsers
        .filter(mentionedUser => mentionedUser.user_id !== user.id) // Don't notify self
        .map(mentionedUser => ({
          p_user_id: mentionedUser.user_id,
          p_type: 'mention',
          p_title: '👋 Você foi mencionado',
          p_message: `${context.authorName} mencionou você em um ${context.type === 'post' ? 'post' : 'comentário'}`,
          p_related_post_id: context.postId || null,
          p_related_comment_id: context.commentId || null,
          p_related_user_id: user.id,
          p_icon: 'at-sign',
          p_link: context.postId ? `/?post=${context.postId}` : null
        }));

      // Create notifications using the RPC function
      for (const notification of notifications) {
        await supabase.rpc('create_notification', notification);
      }
    } catch (error) {
      console.error('Error creating mention notifications:', error);
    }
  };

  // Process mentions in content and create notifications
  const processMentions = async (
    content: string,
    context: {
      type: 'post' | 'comment';
      postId?: string;
      commentId?: string;
      authorName: string;
    }
  ) => {
    const mentions = extractMentions(content);
    if (mentions.length === 0) return;

    const mentionedUsers = await getUsersByMentions(mentions);
    if (mentionedUsers.length > 0) {
      await notifyMentionedUsers(mentionedUsers, context);
    }
  };

  // Highlight mentions in text for display
  const highlightMentions = (text: string): string => {
    return text.replace(
      /@([a-zA-Z0-9_]+)/g,
      '<span class="text-primary font-medium">@$1</span>'
    );
  };

  return {
    extractMentions,
    getUsersByMentions,
    processMentions,
    highlightMentions,
  };
}