import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface LinkPreview {
  title: string;
  description: string;
  image?: string;
  siteName?: string;
  isYouTube?: boolean;
  youtubeId?: string;
}

export function useLinkPreview(url: string | null) {
  const [preview, setPreview] = useState<LinkPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!url) {
      setPreview(null);
      return;
    }

    const fetchPreview = async () => {
      setLoading(true);
      setError(null);

      try {
        const { data, error } = await supabase.functions.invoke('fetch-link-metadata', {
          body: { url }
        });

        if (error) {
          console.error('Error fetching preview:', error);
          setError(error.message);
          // Fallback to basic preview
          setPreview({
            title: new URL(url).hostname.replace('www.', ''),
            description: `Visitar ${new URL(url).hostname}`,
            siteName: new URL(url).hostname.replace('www.', '')
          });
        } else {
          setPreview(data);
        }
      } catch (err) {
        console.error('Network error:', err);
        setError('Erro de rede');
        // Fallback to basic preview
        setPreview({
          title: new URL(url).hostname.replace('www.', ''),
          description: `Visitar ${new URL(url).hostname}`,
          siteName: new URL(url).hostname.replace('www.', '')
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPreview();
  }, [url]);

  return { preview, loading, error };
}