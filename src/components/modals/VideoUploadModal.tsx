import { useState, useCallback } from "react";
import { X, Upload, Video as VideoIcon, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface VideoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { text: string; video?: File; videoUrl?: string; embedUrl?: string }) => void;
}

export function VideoUploadModal({ isOpen, onClose, onSubmit }: VideoUploadModalProps) {
  const [text, setText] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('video/')) {
        setSelectedVideo(file);
        setPreviewUrl(URL.createObjectURL(file));
        // Limpar URL externa quando arquivo é carregado
        setVideoUrl("");
        setEmbedUrl("");
      }
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedVideo(file);
      setPreviewUrl(URL.createObjectURL(file));
      // Limpar URL externa quando arquivo é carregado
      setVideoUrl("");
      setEmbedUrl("");
    }
  };

  const convertToEmbedUrl = (url: string): string => {
    // YouTube
    const youtubeRegex = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/;
    const youtubeMatch = url.match(youtubeRegex);
    if (youtubeMatch) {
      return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
    }

    // Vimeo
    const vimeoRegex = /vimeo\.com\/(\d+)/;
    const vimeoMatch = url.match(vimeoRegex);
    if (vimeoMatch) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }

    return url;
  };

  const handleUrlChange = (url: string) => {
    setVideoUrl(url);
    if (url.trim()) {
      const embed = convertToEmbedUrl(url);
      setEmbedUrl(embed);
      // Limpar arquivo quando URL é inserida
      setSelectedVideo(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
    } else {
      setEmbedUrl("");
    }
  };

  const handleSubmit = () => {
    onSubmit({ 
      text, 
      video: selectedVideo || undefined,
      videoUrl: videoUrl || undefined,
      embedUrl: embedUrl || undefined
    });
    setText("");
    setSelectedVideo(null);
    setVideoUrl("");
    setEmbedUrl("");
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    onClose();
  };

  const removeVideo = () => {
    setSelectedVideo(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const removeUrl = () => {
    setVideoUrl("");
    setEmbedUrl("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gaming-surface border-border/50 max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <VideoIcon className="h-5 w-5 text-gaming-neon-purple" />
            <span>Compartilhar Vídeo</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Textarea
            placeholder="Escreva uma descrição para o vídeo..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[100px] bg-gaming-dark border-border/50 focus:border-primary resize-none"
          />

          <Tabs defaultValue="upload" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-gaming-dark">
              <TabsTrigger value="upload" className="data-[state=active]:bg-gaming-surface">
                Upload de Arquivo
              </TabsTrigger>
              <TabsTrigger value="url" className="data-[state=active]:bg-gaming-surface">
                Link Externo
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-4">
              {!selectedVideo && (
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 cursor-pointer ${
                    dragActive
                      ? "border-gaming-neon-purple bg-gaming-neon-purple/10"
                      : "border-border/50 hover:border-gaming-neon-purple/50"
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => document.getElementById('video-upload')?.click()}
                >
                  <VideoIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium mb-2">Arraste um vídeo aqui</p>
                  <p className="text-muted-foreground mb-4">Formatos: MP4, WebM, MOV, AVI</p>
                  <Button variant="outline" size="sm">
                    Escolher Arquivo
                  </Button>
                  <input
                    id="video-upload"
                    type="file"
                    accept="video/*"
                    onChange={handleFileInput}
                    className="hidden"
                  />
                </div>
              )}

              {previewUrl && (
                <div className="relative">
                  <video
                    src={previewUrl}
                    controls
                    className="w-full max-h-96 rounded-lg bg-gaming-dark"
                    preload="metadata"
                  >
                    Seu navegador não suporta o elemento de vídeo.
                  </video>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={removeVideo}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="url" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="video-url">URL do Vídeo</Label>
                <Input
                  id="video-url"
                  placeholder="https://youtube.com/watch?v=... ou https://vimeo.com/..."
                  value={videoUrl}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  className="bg-gaming-dark border-border/50 focus:border-primary"
                />
              </div>

              {embedUrl && (
                <div className="relative">
                  <iframe
                    src={embedUrl}
                    className="w-full aspect-video rounded-lg"
                    allowFullScreen
                    title="Video Preview"
                  />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={removeUrl}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  <div className="absolute bottom-2 left-2 bg-gaming-dark/90 px-2 py-1 rounded text-xs flex items-center">
                    <ExternalLink className="h-3 w-3 mr-1" />
                    {videoUrl.includes('youtube') ? 'YouTube' : videoUrl.includes('vimeo') ? 'Vimeo' : 'Vídeo Externo'}
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              variant="gaming"
              onClick={handleSubmit}
              disabled={!text.trim() && !selectedVideo && !embedUrl}
            >
              Publicar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}