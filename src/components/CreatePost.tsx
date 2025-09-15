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
import { useNavigate, useLocation } from "react-router-dom";
import { useTextareaEmoji } from "@/hooks/useTextareaEmoji";

interface CreatePostProps {
  onPostCreated?: (post: Post) => void;
  groupId?: string;
  groupName?: string;
}

export function CreatePost({ onPostCreated, groupId, groupName }: CreatePostProps) {
  const [content, setContent] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string | null>(groupId || null);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  
  const [pollModalOpen, setPollModalOpen] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  
  const { groups } = useGroups();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { textareaRef, insertEmoji } = useTextareaEmoji(content, setContent);
  
  // Se um groupId foi fornecido, este componente está dentro de um espaço específico
  const isInGroup = !!groupId;
  
  // Verificar se estamos em uma página de evento/destaque (feed simplificado)
  const isEventFeed = location.pathname.startsWith('/destaque/');
  
  // Filtrar apenas espaços que o usuário é membro, ordenados por favoritos primeiro
  const joinedGroups = groups
    .filter(group => group.isJoined)
    .sort((a, b) => {
      // Aqui você pode adicionar lógica de favoritos se existir
      return a.name.localeCompare(b.name);
    });
  
  const selectedGroupData = selectedGroup 
    ? groups.find(g => g.id === selectedGroup) 
    : null;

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

            {/* Group Selector - Only show in main feed and not in event feeds */}
            {!isInGroup && !isEventFeed && (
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
                          : "Escolher espaço (opcional)"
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
                      className={`${!selectedGroup ? 'bg-primary/20' : ''} hover:bg-primary/10 cursor-pointer`}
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
                        className={`${selectedGroup === group.id ? 'bg-primary/20' : ''} hover:bg-primary/10 cursor-pointer`}
                        title={group.name} // Tooltip para nomes longos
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
            
            {/* Group indicator when inside a group */}
            {isInGroup && groupName && (
              <div className="flex items-center">
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span className="text-sm">Publicando em {groupName}</span>
                </div>
              </div>
            )}
            
            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center space-x-1 overflow-x-auto flex-shrink-0">
                {/* Show image and link options only if NOT in event feed */}
                {!isEventFeed && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="space-x-1 md:space-x-2 hover:text-gaming-neon-blue transition-colors flex-shrink-0"
                    onClick={() => setImageModalOpen(true)}
                  >
                    <Image className="h-4 w-4" />
                    <span className="hidden sm:inline text-xs md:text-sm">Imagem</span>
                  </Button>
                )}

                {/* Show poll option only if NOT in event feed */}
                {!isEventFeed && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="space-x-1 md:space-x-2 hover:text-gaming-neon-green transition-colors flex-shrink-0"
                    onClick={() => setPollModalOpen(true)}
                  >
                    <BarChart3 className="h-4 w-4" />
                    <span className="hidden sm:inline text-xs md:text-sm">Enquete</span>
                  </Button>
                )}
                
                {/* Show link option only if NOT in event feed */}
                {!isEventFeed && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="space-x-1 md:space-x-2 hover:text-gaming-neon-purple transition-colors flex-shrink-0"
                    onClick={() => setLinkModalOpen(true)}
                  >
                    <Link className="h-4 w-4" />
                    <span className="hidden sm:inline text-xs md:text-sm">Link</span>
                  </Button>
                )}

                <EmojiPicker 
                  onEmojiSelect={insertEmoji}
                  className="hover:text-gaming-neon-orange transition-colors"
                />
              </div>
              
              <Button 
                variant="gaming" 
                size="sm"
                className="ml-auto space-x-1 md:space-x-2 flex-shrink-0"
                disabled={!content.trim()}
                onClick={() => {
                  if (content.trim()) {
                    const newPost = {
                      content: {
                        text: content,
                        type: "text" as const
                      },
                      group: isInGroup ? (groupName || "Feed Geral") : (selectedGroupData ? selectedGroupData.name : "Feed Geral"),
                      groupId: selectedGroup
                    };
                    onPostCreated?.(newPost as any);
                    setContent("");
                  }
                }}
              >
                <Send className="h-3 w-3 md:h-4 md:w-4" />
                <span className="text-xs md:text-sm">Publicar</span>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>

      {/* Modals */}
      <ImageUploadModal
        isOpen={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        onSubmit={async (data) => {
          let imageUrl = undefined;
          
          if (data.image) {
            try {
              // Upload da imagem para o Supabase Storage
              const fileName = `${Date.now()}-${data.image.name}`;
              const filePath = `posts/${fileName}`;
              
              const { data: uploadData, error: uploadError } = await supabase.storage
                .from('feed_posts')
                .upload(filePath, data.image, {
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
                return;
              }

              // Obter URL pública da imagem
              const { data: urlData } = supabase.storage
                .from('feed_posts')
                .getPublicUrl(filePath);
              
              imageUrl = urlData.publicUrl;
            } catch (error) {
              console.error('Erro no upload:', error);
              toast({
                title: "Erro no upload",
                description: "Não foi possível fazer upload da imagem",
                variant: "destructive",
              });
              return;
            }
          }

          const newPost = {
            content: {
              text: data.text,
              type: "text" as const,
              image: imageUrl
            },
            group: isInGroup ? (groupName || "Feed Geral") : (selectedGroupData ? selectedGroupData.name : "Feed Geral"),
            groupId: selectedGroup
          };
          onPostCreated?.(newPost as any);
          setImageModalOpen(false);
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
            groupId: selectedGroup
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
            groupId: selectedGroup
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
