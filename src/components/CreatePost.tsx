
import { Image, BarChart3, Link, Send, ChevronDown, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { useGroups } from "@/contexts/GroupContext";
import { Post } from "@/contexts/PostContext";
import { useAuth } from "@/contexts/AuthContext";
import { useUserProfileContext } from "@/contexts/UserProfileContext";
import { StableUserAvatar } from "@/components/StableUserAvatar";
import { ImageUploadModal } from "./modals/ImageUploadModal";
import { PollModal } from "./modals/PollModal";
import { LinkModal } from "./modals/LinkModal";
import { EmojiPicker } from "@/components/EmojiPicker";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { useTextareaEmoji } from "@/hooks/useTextareaEmoji";

interface CreatePostProps {
  onPostCreated?: (post: Post) => void;
  groupId?: string;
  groupName?: string;
  eventId?: string;
}

export function CreatePost({ onPostCreated, groupId, groupName, eventId }: CreatePostProps) {
  const [content, setContent] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string | null>(groupId || null);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const [pollModalOpen, setPollModalOpen] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  
  const { groups } = useGroups();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { textareaRef, insertEmoji } = useTextareaEmoji(content, setContent);
  
  // Se um groupId foi fornecido, este componente está dentro de um grupo específico
  const isInGroup = !!groupId;
  
  // Filtrar apenas grupos que o usuário é membro, ordenados por favoritos primeiro
  const joinedGroups = groups
    .filter(group => group.isJoined)
    .sort((a, b) => {
      // Aqui você pode adicionar lógica de favoritos se existir
      return a.name.localeCompare(b.name);
    });
  
  const selectedGroupData = selectedGroup 
    ? groups.find(g => g.id === selectedGroup) 
    : null;

  const handleImageSelect = (file: File) => {
    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
    setImageModalOpen(false);
  };

  const removeImage = () => {
    setSelectedImage(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const uploadImage = async (imageFile: File): Promise<string | null> => {
    try {
      setIsUploading(true);
      
      // Gerar nome único para o arquivo
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}-${imageFile.name}`;
      const filePath = eventId ? `events/${fileName}` : `posts/${fileName}`;
      
      // Upload da imagem para o Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('feed_posts')
        .upload(filePath, imageFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('Erro no upload:', uploadError);
        toast({
          title: "Erro no upload",
          description: "Não foi possível fazer upload da imagem",
          variant: "destructive",
        });
        return null;
      }

      // Obter URL pública da imagem
      const { data: urlData } = supabase.storage
        .from('feed_posts')
        .getPublicUrl(filePath);
      
      return urlData.publicUrl;
    } catch (error) {
      console.error('Erro no upload:', error);
      toast({
        title: "Erro no upload",
        description: "Não foi possível fazer upload da imagem",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  const handlePublish = async () => {
    if (!content.trim() && !selectedImage) {
      toast({
        title: "Conteúdo necessário",
        description: "Adicione texto ou uma imagem para publicar",
        variant: "destructive",
      });
      return;
    }

    if (!user) {
      toast({
        title: "Login necessário",
        description: "Você precisa estar logado para criar um post",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsUploading(true);

      let imageUrl = null;
      if (selectedImage) {
        imageUrl = await uploadImage(selectedImage);
        if (!imageUrl) {
          return; // Upload falhou, erro já foi mostrado
        }
      }

      // Para eventos, criar um post mais simples que é compatível com EventFeed
      if (eventId) {
        const simplePost = {
          content: {
            text: content.trim(),
            type: "text" as const,
            image: imageUrl || undefined
          },
          eventId: eventId,
          // Incluir a URL da imagem diretamente para compatibilidade
          imageUrl: imageUrl || undefined
        };
        
        onPostCreated?.(simplePost as any);
      } else {
        // Para posts normais, usar a estrutura completa
        const newPost = {
          content: {
            text: content.trim(),
            type: "text" as const,
            image: imageUrl || undefined
          },
          group: isInGroup ? (groupName || "Feed Geral") : (selectedGroupData ? selectedGroupData.name : "Feed Geral"),
          groupId: selectedGroup,
        };

        onPostCreated?.(newPost as any);
      }
      
      // Limpar formulário
      setContent("");
      removeImage();
      
      toast({
        title: "Sucesso!",
        description: "Post publicado com sucesso",
      });
    } catch (error) {
      console.error('Erro ao publicar:', error);
      toast({
        title: "Erro",
        description: "Não foi possível publicar o post",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card className="bg-gaming-surface border-border/50 mb-6">
      <CardContent className="p-4 md:p-6">
        <div className="flex space-x-3 md:space-x-4">
          {/* User Avatar */}
          <StableUserAvatar className="h-10 w-10 md:h-12 md:w-12 flex-shrink-0" />
          
          {/* Content */}
          <div className="flex-1 min-w-0 space-y-4">
            <Textarea
              ref={textareaRef}
              placeholder="O que você gostaria de compartilhar hoje?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[100px] md:min-h-[120px] bg-gaming-dark border-border/50 focus:border-primary resize-none placeholder:text-muted-foreground/70 text-sm md:text-base"
            />

            {/* Preview da imagem selecionada */}
            {previewUrl && (
              <div className="relative">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-full max-h-96 object-cover rounded-lg border border-border/50"
                />
                <Button
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={removeImage}
                >
                  ✕
                </Button>
              </div>
            )}

            {/* Group Selector - Only show in main feed */}
            {!isInGroup && !eventId && (
              <div className="flex items-center">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground hover:text-foreground transition-colors border-none bg-transparent h-auto p-2"
                    >
                      <Users className="h-4 w-4 mr-2" />
                      <span className="text-sm">
                        {selectedGroupData 
                          ? `${selectedGroupData.name.length > 25 
                              ? selectedGroupData.name.substring(0, 25) + '...' 
                              : selectedGroupData.name}`
                          : "Escolher grupo (opcional)"
                        }
                      </span>
                      <ChevronDown className="h-3 w-3 ml-2" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent 
                    align="start" 
                    className="w-64 max-h-60 overflow-y-auto bg-gaming-surface border-border/50"
                  >
                    <DropdownMenuItem
                      onSelect={() => setSelectedGroup(null)}
                      className={`${!selectedGroup ? 'bg-accent' : ''} hover:bg-accent/50 cursor-pointer`}
                    >
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded-full bg-gradient-primary flex-shrink-0" />
                        <span className="text-sm">Feed Geral da Comunidade</span>
                      </div>
                    </DropdownMenuItem>
                    
                    {joinedGroups.map((group) => (
                      <DropdownMenuItem
                        key={group.id}
                        onSelect={() => setSelectedGroup(group.id)}
                        className={`${selectedGroup === group.id ? 'bg-accent' : ''} hover:bg-accent/50 cursor-pointer`}
                        title={group.name}
                      >
                        <div className="flex items-center space-x-2 w-full">
                          <div className="w-4 h-4 rounded-full bg-gaming-accent flex-shrink-0" />
                          <span className="text-sm truncate">
                            {group.name}
                          </span>
                          <div className="flex items-center space-x-1 ml-auto flex-shrink-0">
                            <span className="text-xs text-muted-foreground">
                              {group.members}
                            </span>
                            {group.isPrivate && (
                              <div className="w-2 h-2 rounded-full bg-gaming-neon-purple" title="Privado" />
                            )}
                          </div>
                        </div>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
            
            {/* Group indicator when inside a group or event */}
            {(isInGroup && groupName) && (
              <div className="flex items-center">
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span className="text-sm">Publicando em {groupName}</span>
                </div>
              </div>
            )}

            {eventId && (
              <div className="flex items-center">
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <span className="text-sm">📅 Publicando no evento</span>
                </div>
              </div>
            )}
            
            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center space-x-1 overflow-x-auto flex-shrink-0">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="space-x-1 md:space-x-2 hover:text-gaming-neon-blue transition-colors flex-shrink-0"
                  onClick={() => setImageModalOpen(true)}
                >
                  <Image className="h-4 w-4" />
                  <span className="hidden sm:inline text-xs md:text-sm">Foto</span>
                </Button>

                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="space-x-1 md:space-x-2 hover:text-gaming-neon-green transition-colors flex-shrink-0"
                  onClick={() => setPollModalOpen(true)}
                >
                  <BarChart3 className="h-4 w-4" />
                  <span className="hidden sm:inline text-xs md:text-sm">Enquete</span>
                </Button>
                
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="space-x-1 md:space-x-2 hover:text-gaming-neon-purple transition-colors flex-shrink-0"
                  onClick={() => setLinkModalOpen(true)}
                >
                  <Link className="h-4 w-4" />
                  <span className="hidden sm:inline text-xs md:text-sm">Link</span>
                </Button>

                <EmojiPicker 
                  onEmojiSelect={insertEmoji}
                  className="hover:text-gaming-neon-orange transition-colors"
                />
              </div>
              
              <Button 
                variant="gaming" 
                size="sm"
                className="ml-auto space-x-1 md:space-x-2 flex-shrink-0"
                disabled={(!content.trim() && !selectedImage) || isUploading}
                onClick={handlePublish}
              >
                <Send className="h-3 w-3 md:h-4 md:w-4" />
                <span className="text-xs md:text-sm">
                  {isUploading ? 'Publicando...' : 'Publicar'}
                </span>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>

      {/* Modais */}
      <ImageUploadModal
        isOpen={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        onSubmit={(data) => {
          if (data.image) {
            handleImageSelect(data.image);
            if (data.text) {
              setContent(data.text);
            }
          }
        }}
      />

      <PollModal
        isOpen={pollModalOpen}
        onClose={() => setPollModalOpen(false)}
        onSubmit={(data) => {
          const newPost = {
            content: {
              text: data.title,
              type: "poll" as const,
              poll: {
                options: data.options.map(option => ({ text: option, votes: 0 })),
                multipleChoice: data.multipleChoice,
                totalVotes: 0
              }
            },
            group: isInGroup ? (groupName || "Feed Geral") : (selectedGroupData ? selectedGroupData.name : "Feed Geral"),
            groupId: selectedGroup,
            eventId: eventId || undefined
          };
          onPostCreated?.(newPost as any);
          setPollModalOpen(false);
        }}
      />

      <LinkModal
        isOpen={linkModalOpen}
        onClose={() => setLinkModalOpen(false)}
        onSubmit={(data) => {
          const newPost = {
            content: {
              text: data.text || data.title || "",
              type: "link" as const,
              link: {
                url: data.url,
                title: data.title,
                description: data.description
              }
            },
            group: isInGroup ? (groupName || "Feed Geral") : (selectedGroupData ? selectedGroupData.name : "Feed Geral"),
            groupId: selectedGroup,
            eventId: eventId || undefined
          };
          onPostCreated?.(newPost as any);
          setLinkModalOpen(false);
          
          // Redirecionar para o feed se não estivermos já nele
          if (window.location.pathname !== '/') {
            navigate('/');
          }
        }}
      />
    </Card>
  );
}
