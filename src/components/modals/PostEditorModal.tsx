import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ImageUploadModal } from "./ImageUploadModal";
import { VideoUploadModal } from "./VideoUploadModal";
import { PollModal } from "./PollModal";
import {
  Plus,
  Image as ImageIcon,
  Video,
  BarChart3,
  Bold,
  List,
  Link as LinkIcon,
  X
} from "lucide-react";

interface PostEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    title?: string;
    content: string;
    image?: File | null;
    video?: File | string;
    poll?: {
      title: string;
      options: string[];
      multipleChoice: boolean;
    };
    tags?: string[];
  }) => void;
  groupName?: string;
}

export function PostEditorModal({ isOpen, onClose, onSubmit, groupName }: PostEditorModalProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<File | string | null>(null);
  const [selectedPoll, setSelectedPoll] = useState<{
    title: string;
    options: string[];
    multipleChoice: boolean;
  } | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isPollModalOpen, setIsPollModalOpen] = useState(false);

  const handleImageSubmit = (data: { text: string; image: File | null }) => {
    if (data.image) {
      setSelectedImage(data.image);
    }
    setIsImageModalOpen(false);
  };

  const handleVideoSubmit = (data: { text: string; video?: File; videoUrl?: string; embedUrl?: string }) => {
    if (data.video) {
      setSelectedVideo(data.video);
    } else if (data.videoUrl) {
      setSelectedVideo(data.videoUrl);
    }
    setIsVideoModalOpen(false);
  };

  const handlePollSubmit = (data: { title: string; options: string[]; multipleChoice: boolean }) => {
    setSelectedPoll(data);
    setIsPollModalOpen(false);
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleSubmit = () => {
    if (!content.trim()) return;

    onSubmit({
      title: title.trim() || undefined,
      content: content.trim(),
      image: selectedImage,
      video: selectedVideo || undefined,
      poll: selectedPoll || undefined,
      tags: tags.length > 0 ? tags : undefined,
    });

    // Reset form
    setTitle("");
    setContent("");
    setSelectedImage(null);
    setSelectedVideo(null);
    setSelectedPoll(null);
    setTags([]);
    setNewTag("");
    onClose();
  };

  const handleClose = () => {
    // Reset form when closing
    setTitle("");
    setContent("");
    setSelectedImage(null);
    setSelectedVideo(null);
    setSelectedPoll(null);
    setTags([]);
    setNewTag("");
    onClose();
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-gaming-surface border-gaming-accent">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-foreground">
              Criar Nova Publicação
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {groupName ? `Publicando em ${groupName}` : "Compartilhe algo interessante com o grupo"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* User Avatar */}
            <div className="flex items-center space-x-3">
              <Avatar>
                <AvatarImage src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face" />
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-foreground">Seu Nome</p>
                <p className="text-sm text-muted-foreground">Publicando no grupo</p>
              </div>
            </div>

            {/* Title Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Título (opcional)
              </label>
              <Input
                placeholder="Adicione um título para sua publicação..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-gaming-dark border-gaming-accent text-foreground placeholder:text-muted-foreground focus:text-foreground"
              />
            </div>

            {/* Content Field */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-foreground">
                  Conteúdo
                </label>
                <div className="flex space-x-1">
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground">
                    <Bold className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground">
                    <List className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground">
                    <LinkIcon className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <Textarea
                placeholder="O que você gostaria de compartilhar?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="bg-gaming-dark border-gaming-accent text-foreground placeholder:text-muted-foreground resize-none focus:text-foreground min-h-[120px]"
                rows={6}
              />
            </div>

            {/* Media Attachments */}
            <div className="space-y-3">
              {selectedImage && (
                <div className="relative bg-gaming-dark rounded-lg p-3 border border-gaming-accent">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <ImageIcon className="h-4 w-4 text-gaming-neon-blue" />
                      <span className="text-sm text-foreground">Imagem selecionada</span>
                    </div>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      onClick={() => setSelectedImage(null)}
                      className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              )}

              {selectedVideo && (
                <div className="relative bg-gaming-dark rounded-lg p-3 border border-gaming-accent">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Video className="h-4 w-4 text-gaming-neon-purple" />
                      <span className="text-sm text-foreground">Vídeo selecionado</span>
                    </div>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      onClick={() => setSelectedVideo(null)}
                      className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              )}

              {selectedPoll && (
                <div className="relative bg-gaming-dark rounded-lg p-3 border border-gaming-accent">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <BarChart3 className="h-4 w-4 text-gaming-neon-green" />
                      <span className="text-sm text-foreground">Enquete: {selectedPoll.title}</span>
                    </div>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      onClick={() => setSelectedPoll(null)}
                      className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Media Buttons */}
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsImageModalOpen(true)}
                className="text-gaming-neon-blue hover:text-gaming-neon-blue hover:bg-gaming-neon-blue/10"
              >
                <ImageIcon className="h-4 w-4 mr-2" />
                Adicionar Imagem
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsVideoModalOpen(true)}
                className="text-gaming-neon-purple hover:text-gaming-neon-purple hover:bg-gaming-neon-purple/10"
              >
                <Video className="h-4 w-4 mr-2" />
                Adicionar Vídeo
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsPollModalOpen(true)}
                className="text-gaming-neon-green hover:text-gaming-neon-green hover:bg-gaming-neon-green/10"
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                Criar Enquete
              </Button>
            </div>

            {/* Tags Section */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-foreground">
                Tags (opcional)
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {tags.map((tag) => (
                  <Badge
                    key={tag}
                    className="bg-gaming-neon-blue/20 text-gaming-neon-blue border-gaming-neon-blue/30 pr-1"
                  >
                    {tag}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeTag(tag)}
                      className="h-4 w-4 p-0 ml-1 text-gaming-neon-blue hover:text-gaming-neon-blue"
                    >
                      <X className="h-2 w-2" />
                    </Button>
                  </Badge>
                ))}
              </div>
              <div className="flex space-x-2">
                <Input
                  placeholder="Adicionar tag..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTag()}
                  className="bg-gaming-dark border-gaming-accent text-foreground placeholder:text-muted-foreground focus:text-foreground"
                />
                <Button size="sm" onClick={addTag} variant="ghost" className="text-gaming-neon-blue hover:text-gaming-neon-blue">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gaming-accent">
              <Button variant="ghost" onClick={handleClose} className="text-muted-foreground hover:text-foreground">
                Cancelar
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={!content.trim()}
                variant="gaming"
                className="min-w-[100px]"
              >
                <Plus className="h-4 w-4 mr-2" />
                Publicar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Sub-modals */}
      <ImageUploadModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        onSubmit={handleImageSubmit}
      />
      <VideoUploadModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        onSubmit={handleVideoSubmit}
      />
      <PollModal
        isOpen={isPollModalOpen}
        onClose={() => setIsPollModalOpen(false)}
        onSubmit={handlePollSubmit}
      />
    </>
  );
}