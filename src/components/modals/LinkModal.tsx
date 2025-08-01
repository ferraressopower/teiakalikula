import { useState } from "react";
import { Link, ExternalLink, Play, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

interface LinkPreview {
  title?: string;
  description?: string;
  image?: string;
  url: string;
}

interface LinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { 
    text: string; 
    url: string; 
    title?: string; 
    description?: string;
    image?: string;
    embedUrl?: string;
  }) => void;
}

export function LinkModal({ isOpen, onClose, onSubmit }: LinkModalProps) {
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [linkPreview, setLinkPreview] = useState<LinkPreview | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Detectar se é um vídeo do YouTube e extrair ID
  const getYouTubeVideoId = (url: string): string | null => {
    const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  // Buscar preview do link
  const fetchLinkPreview = async (linkUrl: string) => {
    setIsLoading(true);
    try {
      // Verificar se é um vídeo do YouTube
      const youtubeId = getYouTubeVideoId(linkUrl);
      if (youtubeId) {
        setLinkPreview({
          title: "Vídeo do YouTube",
          description: "Clique para assistir ao vídeo",
          image: `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`,
          url: linkUrl
        });
        setIsLoading(false);
        return;
      }

      // Para outros links, fazer um preview simples
      const domain = new URL(linkUrl).hostname;
      setLinkPreview({
        title: `Link de ${domain}`,
        description: "Clique para acessar o link",
        url: linkUrl
      });
    } catch (error) {
      setLinkPreview({
        title: "Link",
        description: "Clique para acessar",
        url: linkUrl
      });
    }
    setIsLoading(false);
  };

  const handleUrlChange = (value: string) => {
    setUrl(value);
    
    // Buscar preview se for uma URL válida
    if (value && /^https?:\/\/.+/.test(value)) {
      fetchLinkPreview(value);
    } else {
      setLinkPreview(null);
    }
  };

  const handleSubmit = () => {
    if (url.trim()) {
      const youtubeId = getYouTubeVideoId(url);
      const embedUrl = youtubeId ? `https://www.youtube.com/embed/${youtubeId}` : undefined;
      
      onSubmit({
        text,
        url,
        title: linkPreview?.title,
        description: linkPreview?.description,
        image: linkPreview?.image,
        embedUrl
      });
      setText("");
      setUrl("");
      setLinkPreview(null);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gaming-surface border-border/50 max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Link className="h-5 w-5 text-gaming-neon-purple" />
            <span>Adicionar Link</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="link-text">Descrição (opcional)</Label>
            <Textarea
              id="link-text"
              placeholder="Adicione um comentário sobre o link..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-h-[80px] bg-gaming-dark border-border/50 focus:border-primary resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="link-url">URL do Link</Label>
            <Input
              id="link-url"
              placeholder="https://exemplo.com ou https://youtube.com/watch?v=..."
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              className="bg-gaming-dark border-border/50 focus:border-primary"
            />
          </div>

          {isLoading && (
            <Card className="bg-gaming-dark border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <Loader2 className="h-4 w-4 animate-spin text-gaming-neon-blue" />
                  <span className="text-muted-foreground">Carregando preview...</span>
                </div>
              </CardContent>
            </Card>
          )}

          {linkPreview && (
            <Card className="bg-gaming-dark border-border/50 hover:border-gaming-neon-blue/50 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start space-x-4">
                  {linkPreview.image && (
                    <div className="relative w-20 h-20 flex-shrink-0">
                      <img
                        src={linkPreview.image}
                        alt="Link preview"
                        className="w-full h-full rounded-lg object-cover"
                      />
                      {getYouTubeVideoId(url) && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                          <Play className="h-6 w-6 text-white" />
                        </div>
                      )}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm mb-1 truncate">
                      {linkPreview.title}
                    </h4>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {linkPreview.description}
                    </p>
                    <div className="flex items-center mt-2 text-xs text-gaming-neon-blue">
                      <ExternalLink className="h-3 w-3 mr-1" />
                      {new URL(url).hostname}
                    </div>
                    {getYouTubeVideoId(url) && (
                      <div className="mt-2">
                        <span className="text-xs bg-red-500 text-white px-2 py-1 rounded-full">
                          YouTube
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              variant="gaming"
              onClick={handleSubmit}
              disabled={!url.trim()}
            >
              Adicionar Link
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}