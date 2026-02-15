import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

const InviteRedirect = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    const processInvite = async () => {
      if (!slug) {
        navigate('/auth');
        return;
      }

      try {
        // Increment clicks via security definer function
        await supabase.rpc('increment_invite_clicks', { p_slug: slug });

        // Store invite slug in localStorage for post-signup tracking
        localStorage.setItem('invite_ref', slug);
      } catch (err) {
        console.error('Error processing invite:', err);
      }

      // Redirect to auth page
      navigate('/auth');
    };

    processInvite();
  }, [slug, navigate]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <p className="text-muted-foreground">Redirecionando...</p>
    </div>
  );
};

export default InviteRedirect;
