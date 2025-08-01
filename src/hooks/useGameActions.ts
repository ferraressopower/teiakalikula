import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export function useGameActions() {
  const { user } = useAuth();

  const trackAction = async (actionType: string, actionData?: any) => {
    if (!user?.id) return;

    try {
      await supabase.from('user_actions').insert({
        user_id: user.id,
        action_type: actionType,
        action_data: actionData
      });
    } catch (error) {
      console.error('Error tracking action:', error);
    }
  };

  // Ações específicas para facilitar o uso
  const actions = {
    createPost: (postData?: any) => trackAction('post_created', postData),
    commentPost: (postId: string) => trackAction('comment_created', { post_id: postId }),
    likePost: (postId: string) => trackAction('post_liked', { post_id: postId }),
    joinGroup: (groupId: string) => trackAction('group_joined', { group_id: groupId }),
    createGroup: (groupData?: any) => trackAction('group_created', groupData),
    completeQuiz: (quizData?: any) => trackAction('quiz_completed', quizData),
    shareContent: (contentData?: any) => trackAction('content_shared', contentData),
  };

  return { trackAction, actions };
}