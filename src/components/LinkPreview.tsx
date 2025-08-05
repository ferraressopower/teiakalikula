import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLinkPreview } from "@/hooks/useLinkPreview";
import { useState } from "react";

interface LinkPreviewProps {
  url: string;
  linkData?: {
    title?: string;
    description?: string;
  };
}

export function LinkPreview({ url, linkData }: LinkPreviewProps) {
  const { preview, loading } = useLinkPreview(url);
  const [imageError, setImageError] = useState(false);

  if (loading) {
    return (
      <div className="bg-gaming-dark rounded-lg border border-border/50 p-4 mb-3 animate-pulse">
        <div className="aspect-[16/9] bg-gaming-surface rounded mb-3"></div>
        <div className="h-4 bg-gaming-surface rounded w-3/4 mb-2"></div>
        <div className="h-3 bg-gaming-surface rounded w-1/2"></div>
      </div>
    );
  }

  if (!preview) return null;

  return (
    <div 
      className="bg-gaming-dark rounded-lg border border-border/50 hover:border-gaming-neon-blue/50 transition-colors cursor-pointer mb-3 overflow-hidden group"
      onClick={() => window.open(url, '_blank')}
    >
      {/* Link Preview Image */}
      <div className="relative aspect-[16/9] bg-gradient-to-br from-gaming-neon-blue/20 to-gaming-neon-purple/20 overflow-hidden">
        {preview.image && !imageError ? (
          <img 
            src={preview.image} 
            alt={preview.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center p-4">
              <ExternalLink className="h-8 w-8 text-gaming-neon-blue mx-auto mb-2" />
              <p className="text-xs text-muted-foreground">
                {preview.siteName || 'Link Preview'}
              </p>
            </div>
          </div>
        )}
        
        {preview.isYouTube && preview.image && !imageError && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
            <div className="bg-red-600 rounded-full p-3 shadow-lg hover:bg-red-700 transition-colors">
              <svg className="h-6 w-6 text-white fill-current" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
          </div>
        )}
      </div>
      
      <div className="p-4">
        <h4 className="font-semibold text-sm mb-2 line-clamp-2 leading-relaxed text-foreground">
          {linkData?.title || preview.title || 'Título do Link'}
        </h4>
        <p className="text-xs text-muted-foreground mb-3 line-clamp-3 leading-relaxed">
          {linkData?.description || preview.description || 'Descrição do conteúdo do link'}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center text-xs text-gaming-neon-blue">
            <ExternalLink className="h-3 w-3 mr-1" />
            {preview.siteName || new URL(url).hostname}
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-xs hover:text-gaming-neon-blue group-hover:bg-gaming-neon-blue/10"
          >
            {preview.isYouTube ? 'Assistir' : 'Abrir Link'}
          </Button>
        </div>
      </div>
    </div>
  );
}