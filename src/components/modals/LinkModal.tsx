import { useState } from "react";
import { Link, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

interface LinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { text: string; url: string; title?: string; description?: string }) => void;
}

export function LinkModal({ isOpen, onClose, onSubmit }: LinkModalProps) {
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [linkPreview, setLinkPreview] = useState<{
    title: string;
    description: string;
    image?: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchLinkPreview = async (url: string) => {
    setIsLoading(true);
    try {
      // Simular busca de metadados Open Graph
      setTimeout(() => {
        setLinkPreview({
          title: "Título do Link",
          description: "Descrição automática do conteúdo do link...",
          image: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=200&fit=crop&crop=center"
        });
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      setIsLoading(false);
    }
  };

  const handleUrlChange = (value: string) => {
    setUrl(value);
    if (value && value.startsWith('http')) {
      fetchLinkPreview(value);
    } else {
      setLinkPreview(null);
    }
  };

  const handleSubmit = () => {
    if (url.trim()) {
      onSubmit({
        text,
        url,
        title: linkPreview?.title,
        description: linkPreview?.description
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
              placeholder="https://exemplo.com"
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              className="bg-gaming-dark border-border/50 focus:border-primary"
            />
          </div>

          {isLoading && (
            <Card className="bg-gaming-dark border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 border-2 border-gaming-neon-blue border-t-transparent rounded-full animate-spin"></div>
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
                    <img
                      src={linkPreview.image}
                      alt="Link preview"
                      className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                    />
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