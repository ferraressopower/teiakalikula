import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useUserProfileContext } from '@/contexts/UserProfileContext';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 30);
}

function generateShortCode(length = 5): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

interface Invite {
  id: string;
  slug: string;
  total_cliques: number;
  total_cadastros: number;
  mensagem_personalizada: string | null;
}

export function useInvite() {
  const { user } = useAuth();
  const { getDisplayName } = useUserProfileContext();
  const [invite, setInvite] = useState<Invite | null>(null);
  const [loading, setLoading] = useState(true);

  const getBaseUrl = () => {
    return window.location.origin;
  };

  const fetchOrCreateInvite = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      // Try to fetch existing invite
      const { data, error } = await supabase
        .from('convites')
        .select('id, slug, total_cliques, total_cadastros, mensagem_personalizada')
        .eq('user_id', user.id)
        .maybeSingle();

      if (data) {
        setInvite(data);
        setLoading(false);
        return;
      }

      // Create new invite
      const displayName = getDisplayName();
      const username = slugify(displayName);
      const codigoCurto = generateShortCode();
      const slug = `${username}-${codigoCurto}`;

      const { data: newInvite, error: insertError } = await supabase
        .from('convites')
        .insert({
          user_id: user.id,
          username_snapshot: displayName,
          codigo_curto: codigoCurto,
          slug,
        })
        .select('id, slug, total_cliques, total_cadastros, mensagem_personalizada')
        .single();

      if (insertError) {
        console.error('Error creating invite:', insertError);
      } else {
        setInvite(newInvite);
      }
    } catch (err) {
      console.error('Error in fetchOrCreateInvite:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrCreateInvite();
  }, [user?.id]);

  const getInviteLink = () => {
    if (!invite) return '';
    return `${getBaseUrl()}/convite/${invite.slug}`;
  };

  const updateCustomMessage = async (message: string) => {
    if (!invite) return;
    await supabase
      .from('convites')
      .update({ mensagem_personalizada: message })
      .eq('id', invite.id);
    setInvite({ ...invite, mensagem_personalizada: message });
  };

  return {
    invite,
    loading,
    getInviteLink,
    updateCustomMessage,
    refetch: fetchOrCreateInvite,
  };
}
