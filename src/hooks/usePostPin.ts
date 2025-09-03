import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export function usePostPin() {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const togglePinPost = async (postId: string): Promise<boolean> => {
    if (!user) {
      toast({ title: "Erro", description: "Você precisa estar logado para fixar posts" });
      return false;
    }

    try {
      setLoading(true);

      // First get the current post to check if it's pinned
      const { data: currentPost, error: fetchError } = await supabase
        .from('posts')
        .select('is_pinned, pinned_at')
        .eq('id', postId)
        .single();

      if (fetchError) throw fetchError;

      const isPinned = currentPost?.is_pinned || false;
      const newPinnedState = !isPinned;

      // Update the post
      const { error: updateError } = await supabase
        .from('posts')
        .update({
          is_pinned: newPinnedState,
          pinned_at: newPinnedState ? new Date().toISOString() : null,
        })
        .eq('id', postId);

      if (updateError) throw updateError;

      toast({
        title: "Sucesso",
        description: newPinnedState ? "Post fixado com sucesso!" : "Post desfixado com sucesso!"
      });

      return true;
    } catch (err) {
      console.error('Error toggling pin status:', err);
      toast({ 
        title: "Erro", 
        description: "Falha ao alterar status de fixação do post" 
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    togglePinPost,
    loading,
  };
}