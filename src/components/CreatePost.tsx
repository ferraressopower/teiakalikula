import { useState, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Link, ImageIcon, X, BarChart3, Youtube, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useGroups } from "@/hooks/useGroups";
import { LinkModal } from "@/components/modals/LinkModal";
import { PollModal } from "@/components/modals/PollModal";
import { v4 as uuidv4 } from 'uuid';
import { useStorage } from "@/hooks/useStorage";
import { EmojiPicker } from "@/components/EmojiPicker";
import { useTextareaEmoji } from "@/hooks/useTextareaEmoji";

export interface Post {
  id?: string;
  authorUserId?: string;
  author: {
    name: string;
    avatar: string;
    level: number;
    badge?: string;
  };
  content: {
    text: string;
    type: "text" | "video" | "poll" | "link";
    image?: string;
    video?: string;
    videoUrl?: string;
    embedUrl?: string;
    poll?: {
      options: { text: string; votes: number }[];
      multipleChoice: boolean;
      totalVotes: number;
    };
    link?: {
      url: string;
      title: string;
      description: string;
    };
  };
  engagement: {
    likes: number;
    comments: number;
    shares: number;
    isLiked: boolean;
    isBookmarked: boolean;
  };
  timestamp: string;
  group: string;
  groupId?: string | null;
  featured?: boolean;
  isPinned?: boolean;
  pinnedAt?: string;
}

interface CreatePostProps {
  onPostCreated?: (post: Post) => void;
  groupName?: string;
  groupId?: string;
  isInGroup?: boolean;
  eventId?: string; // Add support for event posts
}

export function CreatePost({ onPostCreated, groupName, groupId, isInGroup = false, eventId }: CreatePostProps) {
  const [content, setContent] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [pollData, setPollData] = useState<any>(null);
  const [linkData, setLinkData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isPollModalOpen, setIsPollModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(groupId || null);
  const {
    toast
  } = useToast();
  const {
    user
  } = useAuth();
  const {
    groups
  } = useGroups();
  const {
    upload
  } = useStorage();
  const { textareaRef, insertEmoji } = useTextareaEmoji(content, setContent);
  const selectedGroupData = groups.find(group => group.id === selectedGroup);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Erro",
          description: "A imagem deve ter no máximo 5MB.",
          variant: "destructive"
        });
        return;
      }
      setSelectedImage(file);
    }
  };
  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        toast({
          title: "Erro",
          description: "O vídeo deve ter no máximo 20MB.",
          variant: "destructive"
        });
        return;
      }
      setSelectedVideo(file);
    }
  };
  const handleRemoveImage = () => {
    setSelectedImage(null);
  };
  const handleRemoveVideo = () => {
    setSelectedVideo(null);
  };
  const handleOpenLinkModal = () => {
    setIsLinkModalOpen(true);
  };
  const handleCloseLinkModal = () => {
    setIsLinkModalOpen(false);
  };
  const handleLinkSubmit = data => {
    setLinkData(data);
  };
  const handleOpenPollModal = () => {
    setIsPollModalOpen(true);
  };
  const handleClosePollModal = () => {
    setIsPollModalOpen(false);
  };
  const handlePollSubmit = data => {
    setPollData({
      options: data.options.map(option => ({
        text: option,
        votes: 0
      })),
      multipleChoice: data.multipleChoice,
      totalVotes: 0
    });
  };
  const handleSubmit = async () => {
    if (!content.trim()) return;
    
    if (!user) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para postar",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    
    try {
      let processedContent = {
        text: content,
        type: "text" as const,
        image: undefined as string | undefined,
        video: undefined as string | undefined,
        videoUrl: undefined as string | undefined,
        embedUrl: undefined as string | undefined,
        poll: undefined as any,
        link: undefined as any
      };
      if (selectedImage) {
        const imageName = `posts/${user.id}/${uuidv4()}-${selectedImage.name}`;
        const imageUrl = await upload(selectedImage, imageName);
        if (imageUrl) {
          processedContent = {
            ...processedContent,
            type: "media" as const,
            image: imageUrl
          };
        } else {
          toast({
            title: "Erro",
            description: "Não foi possível fazer upload da imagem.",
            variant: "destructive"
          });
          setIsLoading(false);
          return;
        }
      }
      if (selectedVideo) {
        const videoName = `posts/${user.id}/${uuidv4()}-${selectedVideo.name}`;
        const videoUrl = await upload(selectedVideo, videoName);
        if (videoUrl) {
          processedContent = {
            ...processedContent,
            type: "video" as const,
            video: videoUrl
          };
        } else {
          toast({
            title: "Erro",
            description: "Não foi possível fazer upload do vídeo.",
            variant: "destructive"
          });
          setIsLoading(false);
          return;
        }
      }
      if (linkData) {
        processedContent = {
          ...processedContent,
          type: "link" as const,
          link: linkData
        };
      }
      if (pollData) {
        processedContent = {
          ...processedContent,
          type: "poll" as const,
          poll: pollData
        };
      }
      const newPost: Post = {
        content: processedContent,
        group: eventId ? "Feed do Evento" : (isInGroup ? (groupName || "Feed Geral") : (selectedGroupData ? selectedGroupData.name : "Feed Geral")),
        groupId: eventId || selectedGroup, // Use eventId if provided, otherwise use selectedGroup
        featured: false,
        isPinned: false
      };

      // Pass eventId to the post creation if it's an event post
      if (eventId) {
        (newPost as any).eventId = eventId;
      }

      await onPostCreated?.(newPost);
      
      setContent("");
      setSelectedImage(null);
      setSelectedVideo(null);
      setPollData(null);
      setLinkData(null);
      
    } catch (error) {
      console.error('Erro ao criar post:', error);
      toast({
        title: "Erro",
        description: "Erro ao criar post",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };
  return <Card className="bg-gaming-surface border-border/50">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <Avatar>
            {user?.user_metadata?.avatar_url ? <AvatarImage src={user?.user_metadata.avatar_url} alt={user?.user_metadata.name as string} /> : <AvatarFallback>{user?.user_metadata?.name?.toString().charAt(0).toUpperCase() || 'U'}</AvatarFallback>}
          </Avatar>
          <div className="flex-1 space-y-2">
            <Textarea ref={textareaRef} placeholder="Compartilhe algo com a comunidade..." value={content} onChange={e => setContent(e.target.value)} className="bg-gaming-dark border-border/50 focus:border-primary resize-none" rows={3} />
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="icon" onClick={() => textareaRef.current?.focus()}>
                  <EmojiPicker onEmojiSelect={insertEmoji} />
                </Button>
                <Label htmlFor="image-upload" className="cursor-pointer">
                  <Input type="file" id="image-upload" accept="image/*" className="hidden" onChange={handleImageChange} />
                  <Button variant="ghost" size="icon">
                    <ImageIcon className="h-5 w-5 text-gaming-neon-purple" />
                  </Button>
                </Label>
                <Label htmlFor="video-upload" className="cursor-pointer">
                  <Input type="file" id="video-upload" accept="video/*" className="hidden" onChange={handleVideoChange} />
                  <Button variant="ghost" size="icon">
                    <Youtube className="h-5 w-5 text-gaming-neon-red" />
                  </Button>
                </Label>
                <Button variant="ghost" size="icon" onClick={handleOpenLinkModal}>
                  <Link className="h-5 w-5 text-gaming-neon-blue" />
                </Button>
                <Button variant="ghost" size="icon" onClick={handleOpenPollModal}>
                  <BarChart3 className="h-5 w-5 text-gaming-neon-green" />
                </Button>
              </div>
              <Button onClick={handleSubmit} disabled={isLoading || !content.trim() && !selectedImage && !selectedVideo && !pollData && !linkData} className="bg-gaming-neon-blue hover:bg-gaming-neon-blue/80" isLoading={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Postar
              </Button>
            </div>
          </div>
        </div>
        {selectedImage && <Card className="mt-4 bg-gaming-dark border-border/50">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <ImageIcon className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {selectedImage.name}
                </span>
                <Badge variant="secondary" className="text-xs">
                  {Number(selectedImage.size / 1024).toFixed(0)} KB
                </Badge>
              </div>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-red-500" onClick={handleRemoveImage}>
                <X className="h-4 w-4 mr-2" />
                Remover
              </Button>
            </CardContent>
          </Card>}
        {selectedVideo && <Card className="mt-4 bg-gaming-dark border-border/50">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Youtube className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {selectedVideo.name}
                </span>
                <Badge variant="secondary" className="text-xs">
                  {Number(selectedVideo.size / 1024).toFixed(0)} KB
                </Badge>
              </div>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-red-500" onClick={handleRemoveVideo}>
                <X className="h-4 w-4 mr-2" />
                Remover
              </Button>
            </CardContent>
          </Card>}
        <LinkModal isOpen={isLinkModalOpen} onClose={handleCloseLinkModal} onSubmit={handleLinkSubmit} />
        <PollModal isOpen={isPollModalOpen} onClose={handleClosePollModal} onSubmit={handlePollSubmit} />
      </CardContent>
    </Card>;
}
