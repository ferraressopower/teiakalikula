import { Image, Video, BarChart3, Link, Send, ChevronDown, Users } from "lucide-react";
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
import { ImageUploadModal } from "./modals/ImageUploadModal";
import { VideoUploadModal } from "./modals/VideoUploadModal";
import { PollModal } from "./modals/PollModal";
import { LinkModal } from "./modals/LinkModal";

interface CreatePostProps {
  onPostCreated?: (post: Post) => void;
  groupId?: number;
  groupName?: string;
}

export function CreatePost({ onPostCreated, groupId, groupName }: CreatePostProps) {
  const [content, setContent] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<number | null>(groupId || null);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [pollModalOpen, setPollModalOpen] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  
  const { groups } = useGroups();
  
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

  return (
    <Card className="bg-gaming-surface border-border/50 mb-6">
      <CardContent className="p-4 md:p-6">
        <div className="flex space-x-3 md:space-x-4">
          {/* User Avatar */}
          <div className="h-10 w-10 md:h-12 md:w-12 rounded-full bg-gradient-primary flex items-center justify-center flex-shrink-0">
            <span className="text-primary-foreground font-medium text-sm md:text-base">JD</span>
          </div>
          
          {/* Content */}
          <div className="flex-1 min-w-0 space-y-4">
            <Textarea
              placeholder="O que você gostaria de compartilhar hoje?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[100px] md:min-h-[120px] bg-gaming-dark border-border/50 focus:border-primary resize-none placeholder:text-muted-foreground/70 text-sm md:text-base"
            />
            
            {/* Group Selector - Only show in main feed */}
            {!isInGroup && (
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
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center space-x-1 overflow-x-auto flex-shrink-0">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="space-x-1 md:space-x-2 hover:text-gaming-neon-blue transition-colors flex-shrink-0"
                  onClick={() => setImageModalOpen(true)}
                >
                  <Image className="h-4 w-4" />
                  <span className="hidden sm:inline text-xs md:text-sm">Imagem</span>
                </Button>
                
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="space-x-1 md:space-x-2 hover:text-gaming-neon-purple transition-colors flex-shrink-0"
                  onClick={() => setVideoModalOpen(true)}
                >
                  <Video className="h-4 w-4" />
                  <span className="hidden sm:inline text-xs md:text-sm">Vídeo</span>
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
              </div>
              
              <Button 
                variant="gaming" 
                size="sm"
                className="space-x-1 md:space-x-2 flex-shrink-0"
                disabled={!content.trim()}
              onClick={() => {
                if (content.trim()) {
                  const newPost = {
                    author: {
                      name: "Você",
                      avatar: "VC",
                      level: 1
                    },
                    content: {
                      text: content,
                      type: "text" as const
                    },
                    engagement: {
                      likes: 0,
                      comments: 0,
                      shares: 0,
                      isLiked: false,
                      isBookmarked: false
                    },
                    timestamp: "agora",
                    group: isInGroup ? groupName : (selectedGroupData ? selectedGroupData.name : "Feed Geral"),
                    groupId: selectedGroup
                  };
                  onPostCreated?.(newPost);
                  setContent("");
                  // Não resetar o grupo selecionado para melhor UX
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
        onSubmit={(data) => {
          const newPost = {
            author: {
              name: "Você",
              avatar: "VC",
              level: 1
            },
            content: {
              text: data.text,
              type: "text" as const,
              image: data.image ? URL.createObjectURL(data.image) : undefined
            },
            engagement: {
              likes: 0,
              comments: 0,
              shares: 0,
              isLiked: false,
              isBookmarked: false
            },
            timestamp: "agora",
            group: isInGroup ? groupName : (selectedGroupData ? selectedGroupData.name : "Feed Geral"),
            groupId: selectedGroup
          };
          onPostCreated?.(newPost);
          setImageModalOpen(false);
        }}
      />

      <VideoUploadModal
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
        onSubmit={(data) => {
          const newPost = {
            author: {
              name: "Você",
              avatar: "VC",
              level: 1
            },
            content: {
              text: data.text,
              type: "video" as const,
              video: data.video ? URL.createObjectURL(data.video) : undefined,
              videoUrl: data.videoUrl,
              embedUrl: data.embedUrl
            },
            engagement: {
              likes: 0,
              comments: 0,
              shares: 0,
              isLiked: false,
              isBookmarked: false
            },
            timestamp: "agora",
            group: isInGroup ? groupName : (selectedGroupData ? selectedGroupData.name : "Feed Geral"),
            groupId: selectedGroup
          };
          onPostCreated?.(newPost);
          setVideoModalOpen(false);
        }}
      />

      <PollModal
        isOpen={pollModalOpen}
        onClose={() => setPollModalOpen(false)}
        onSubmit={(data) => {
          const newPost = {
            author: {
              name: "Você",
              avatar: "VC",
              level: 1
            },
            content: {
              text: data.title,
              type: "poll" as const,
              poll: {
                options: data.options.map(option => ({ text: option, votes: 0 })),
                multipleChoice: data.multipleChoice,
                totalVotes: 0
              }
            },
            engagement: {
              likes: 0,
              comments: 0,
              shares: 0,
              isLiked: false,
              isBookmarked: false
            },
            timestamp: "agora",
            group: isInGroup ? groupName : (selectedGroupData ? selectedGroupData.name : "Feed Geral"),
            groupId: selectedGroup
          };
          onPostCreated?.(newPost);
          setPollModalOpen(false);
        }}
      />

      <LinkModal
        isOpen={linkModalOpen}
        onClose={() => setLinkModalOpen(false)}
        onSubmit={(data) => {
          const newPost = {
            author: {
              name: "Você",
              avatar: "VC",
              level: 1
            },
            content: {
              text: data.text || data.title || "",
              type: "link" as const,
              link: {
                url: data.url,
                title: data.title,
                description: data.description
              }
            },
            engagement: {
              likes: 0,
              comments: 0,
              shares: 0,
              isLiked: false,
              isBookmarked: false
            },
            timestamp: "agora",
            group: isInGroup ? groupName : (selectedGroupData ? selectedGroupData.name : "Feed Geral"),
            groupId: selectedGroup
          };
          onPostCreated?.(newPost);
          setLinkModalOpen(false);
        }}
      />
    </Card>
  );
}