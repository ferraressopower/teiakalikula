import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, Award, Flame, ExternalLink, BarChart3, Send, Copy, Globe, Edit3, Trash2, Flag, Check } from "lucide-react";
import { getLinkPreview } from "@/utils/linkPreview";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { usePostInteractions } from "@/hooks/usePostInteractions";
import { usePosts } from "@/hooks/usePosts";
import { ImageViewModal } from "@/components/modals/ImageViewModal";

interface PostCardProps {
  id?: string | number;
  authorUserId?: string;
  author: {
    name: string;
    avatar: string;
    level: number;
    badge?: string;
  };
  content: {
    text: string;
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
      title?: string;
      description?: string;
    };
    type: "text" | "poll" | "media" | "video" | "link";
  };
  engagement: {
    likes: number;
    comments: number;
    shares: number;
    isLiked: boolean;
    isBookmarked: boolean;
  };
  timestamp: string;
  group?: string;
  featured?: boolean;
}

interface Comment {
  id: string;
  author: { name: string; avatar: string; level: number };
  content: string;
  timestamp: string;
  likes: number;
  isLiked: boolean;
  replies?: Comment[];
}

export function PostCard({ id, authorUserId, author, content, engagement, timestamp, group, featured }: PostCardProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const { updatePost, deletePost } = usePosts();
  
  // Convert id to string if needed
  const postId = typeof id === 'string' ? id : id?.toString() || '';
  
  // Use real post interactions
  const {
    likes,
    comments: realComments,
    isLiked: realIsLiked,
    likesCount: realLikesCount,
    commentsCount: realCommentsCount,
    toggleLike,
    addComment,
    deleteComment,
    loading: interactionsLoading
  } = usePostInteractions(postId);
  
  // Check if current user is the author
  const isAuthor = user && authorUserId ? user.id === authorUserId : false;
  
  // Poll states
  const [selectedPollOptions, setSelectedPollOptions] = useState<number[]>([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [pollData, setPollData] = useState(content.poll);

  // Other interaction states
  const [isBookmarked, setIsBookmarked] = useState(engagement.isBookmarked);
  const [sharesCount, setSharesCount] = useState(engagement.shares);
  
  // Comments states
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");

  // Post menu states
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(content.text);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [isPostSaved, setIsPostSaved] = useState(false);
  
  // Image viewer modal
  const [showImageModal, setShowImageModal] = useState(false);

  const handleVote = (optionIndex: number) => {
    if (hasVoted || !pollData) return;

    const updatedOptions = pollData.options.map((option, index) => ({
      ...option,
      votes: index === optionIndex ? option.votes + 1 : option.votes
    }));

    const updatedPollData = {
      ...pollData,
      options: updatedOptions,
      totalVotes: pollData.totalVotes + 1
    };

    setPollData(updatedPollData);
    setSelectedPollOptions([optionIndex]);
    setHasVoted(true);
  };

  const handleLike = async () => {
    await toggleLike();
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    toast({
      description: isBookmarked ? "Post removido dos salvos" : "Post salvo com sucesso",
    });
  };

  const handleShare = (type: 'copy' | 'external') => {
    setSharesCount(prev => prev + 1);
    
    switch (type) {
      case 'copy':
        navigator.clipboard.writeText(window.location.href);
        toast({ description: "Link copiado para a área de transferência" });
        break;
      case 'external':
        toast({ description: "Link público gerado" });
        break;
    }
  };

  const handleComment = async () => {
    if (newComment.trim()) {
      await addComment(newComment);
      setNewComment("");
    }
  };

  // Helper function to format timestamp
  const formatCommentTime = (timestamp: string) => {
    const now = new Date();
    const commentDate = new Date(timestamp);
    const diffMs = now.getTime() - commentDate.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    
    if (diffMinutes < 1) return 'agora';
    if (diffMinutes < 60) return `${diffMinutes}min`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d`;
  };

  // Post menu actions
  const handleEditPost = () => {
    setIsEditing(true);
  };

  const handleSaveEdit = async () => {
    if (editedText.trim() && postId) {
      const success = await updatePost(postId, editedText.trim());
      if (success) {
        setIsEditing(false);
      }
    }
  };

  const handleCancelEdit = () => {
    setEditedText(content.text);
    setIsEditing(false);
  };

  const handleDeletePost = async () => {
    if (postId) {
      const success = await deletePost(postId);
      if (success) {
        setShowDeleteDialog(false);
      }
    }
  };

  const handleSavePost = () => {
    setIsPostSaved(!isPostSaved);
    toast({ 
      description: isPostSaved ? "Post removido dos salvos" : "Post salvo nos seus favoritos" 
    });
  };

  const handleReportPost = () => {
    if (reportReason) {
      toast({ description: "Denúncia enviada com sucesso" });
      setShowReportModal(false);
      setReportReason("");
    }
  };
  return (
    <Card className={`bg-gaming-surface border-border/50 hover:border-primary/30 transition-all duration-300 ${featured ? 'ring-1 ring-gaming-neon-purple/50 shadow-neon' : ''}`}>
      <CardContent className="p-6">
        
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="relative">
              {author.avatar && (author.avatar.startsWith('http') || author.avatar.startsWith('/')) ? (
                <img 
                  src={author.avatar} 
                  alt={author.name}
                  className="h-12 w-12 rounded-full object-cover"
                />
              ) : (
                <div className="h-12 w-12 rounded-full bg-gradient-primary flex items-center justify-center">
                  <span className="text-primary-foreground font-medium">
                    {author.avatar}
                  </span>
                </div>
              )}
              <Badge className="absolute -bottom-1 -right-1 text-xs px-1.5 py-0.5 bg-gaming-neon-blue text-gaming-dark">
                {author.level}
              </Badge>
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <h4 className="font-semibold text-foreground cursor-pointer hover:text-gaming-neon-blue transition-colors">
                  {author.name}
                </h4>
                {author.badge && (
                  <Badge variant="outline" className="text-xs">
                    {author.badge}
                  </Badge>
                )}
                {featured && (
                  <Award className="h-4 w-4 text-gaming-neon-purple" />
                )}
              </div>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <span>{timestamp}</span>
                {group && (
                  <>
                    <span>•</span>
                    <span className="text-gaming-neon-blue hover:underline cursor-pointer">
                      {group}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 bg-gaming-surface border-border/50 z-50" align="end">
              <div className="space-y-1">
                {isAuthor ? (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleEditPost}
                      className="w-full justify-start text-sm"
                    >
                      <Edit3 className="h-4 w-4 mr-2" />
                      Editar post
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowDeleteDialog(true)}
                      className="w-full justify-start text-sm text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Excluir post
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleSavePost}
                      className="w-full justify-start text-sm"
                    >
                      {isPostSaved ? (
                        <>
                          <Check className="h-4 w-4 mr-2 text-gaming-neon-green" />
                          <span className="text-gaming-neon-green">Salvo ✓</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-4 w-4 mr-2" />
                          Salvar post
                        </>
                      )}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleSavePost}
                      className="w-full justify-start text-sm"
                    >
                      {isPostSaved ? (
                        <>
                          <Check className="h-4 w-4 mr-2 text-gaming-neon-green" />
                          <span className="text-gaming-neon-green">Salvo ✓</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-4 w-4 mr-2" />
                          Salvar post
                        </>
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowReportModal(true)}
                      className="w-full justify-start text-sm text-orange-500 hover:text-orange-600 hover:bg-orange-500/10"
                    >
                      <Flag className="h-4 w-4 mr-2" />
                      Denunciar post
                    </Button>
                  </>
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* Content */}
        <div className="mb-4">
          {isEditing ? (
            <div className="space-y-3 mb-3">
              <Textarea
                value={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                className="bg-gaming-dark border-border/50 focus:border-primary min-h-[100px]"
                placeholder="Edite o conteúdo do post..."
              />
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancelEdit}
                >
                  Cancelar
                </Button>
                <Button
                  size="sm"
                  onClick={handleSaveEdit}
                  className="bg-gaming-neon-green hover:bg-gaming-neon-green/80"
                >
                  Salvar alterações
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-foreground leading-relaxed mb-3">
              {editedText}
            </p>
          )}
          
          {/* Image Content */}
          {content.image && (
            <div className="rounded-lg overflow-hidden border border-border/50 mb-3 group cursor-pointer relative">
              <img 
                src={content.image} 
                alt="Post content" 
                className="w-full aspect-square object-cover group-hover:scale-105 transition-all duration-300"
                onClick={() => setShowImageModal(true)}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                <div className="bg-black/50 backdrop-blur-sm rounded-full p-2">
                  <span className="text-white text-sm font-medium">Clique para ampliar</span>
                </div>
              </div>
            </div>
          )}

          {/* Video Content */}
          {(content.video || content.embedUrl) && (
            <div className="rounded-lg overflow-hidden border border-border/50 mb-3">
              {content.embedUrl ? (
                <div className="relative aspect-video">
                  <iframe
                    src={content.embedUrl}
                    className="w-full h-full"
                    allowFullScreen
                    title="Embedded Video"
                  />
                </div>
              ) : content.video ? (
                <video
                  src={content.video}
                  controls
                  className="w-full max-h-96 bg-gaming-dark"
                  preload="metadata"
                >
                  Seu navegador não suporta o elemento de vídeo.
                </video>
              ) : null}
            </div>
          )}

          {/* Poll Content */}
          {pollData && (
            <div className="bg-gaming-dark rounded-lg p-4 border border-border/50 mb-3">
              <div className="flex items-center space-x-2 mb-3">
                <BarChart3 className="h-4 w-4 text-gaming-neon-green" />
                <span className="text-sm font-medium">Enquete</span>
                <Badge variant="outline" className="text-xs">
                  {pollData.totalVotes} votos
                </Badge>
                {hasVoted && (
                  <Badge className="text-xs bg-gaming-neon-green/20 text-gaming-neon-green border-gaming-neon-green/30">
                    Votado
                  </Badge>
                )}
              </div>
              
              <div className="space-y-2">
                {pollData.options.map((option, index) => {
                  const percentage = pollData.totalVotes > 0 
                    ? (option.votes / pollData.totalVotes) * 100 
                    : 0;
                  
                  const isSelected = selectedPollOptions.includes(index);
                  const isClickable = !hasVoted;
                  
                  return (
                    <div
                      key={index}
                      className={`relative p-3 rounded-lg border transition-all duration-300 ${
                        isSelected 
                          ? 'border-gaming-neon-green bg-gaming-neon-green/10 ring-1 ring-gaming-neon-green/30' 
                          : hasVoted 
                            ? 'border-border/30' 
                            : 'border-border/50 hover:border-gaming-neon-blue/50 cursor-pointer'
                      } ${isClickable ? 'hover:bg-gaming-surface/50' : ''}`}
                      onClick={() => isClickable && handleVote(index)}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className={`text-sm ${isSelected ? 'font-medium text-gaming-neon-green' : ''}`}>
                          {option.text}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {option.votes} ({percentage.toFixed(1)}%)
                        </span>
                      </div>
                      <Progress 
                        value={percentage} 
                        className={`h-2 transition-all duration-500 ${
                          isSelected ? 'bg-gaming-neon-green/20' : ''
                        }`} 
                      />
                      {isSelected && (
                        <div className="absolute inset-0 rounded-lg bg-gaming-neon-green/5 animate-pulse" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Link Content */}
          {content.link && (() => {
            const preview = getLinkPreview(content.link.url);
            
            return (
              <div 
                className="bg-gaming-dark rounded-lg border border-border/50 hover:border-gaming-neon-blue/50 transition-colors cursor-pointer mb-3 overflow-hidden group"
                onClick={() => window.open(content.link!.url, '_blank')}
              >
                {/* Link Preview Image */}
                <div className="relative aspect-[16/9] bg-gradient-to-br from-gaming-neon-blue/20 to-gaming-neon-purple/20 overflow-hidden">
                  {preview.image ? (
                    <img 
                      src={preview.image} 
                      alt={preview.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        // Fallback se a imagem não carregar
                        const target = e.currentTarget;
                        target.style.display = 'none';
                        const fallback = target.parentElement?.querySelector('.fallback-preview');
                        if (fallback) {
                          fallback.classList.remove('hidden');
                        }
                      }}
                    />
                  ) : null}
                  <div className={`fallback-preview absolute inset-0 flex items-center justify-center ${preview.image ? 'hidden' : ''}`}>
                    <div className="text-center p-4">
                      <ExternalLink className="h-8 w-8 text-gaming-neon-blue mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground">
                        {preview.siteName || 'Link Preview'}
                      </p>
                    </div>
                  </div>
                  {preview.isYouTube && preview.image && (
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
                  <h4 className="font-semibold text-sm mb-2 line-clamp-2 leading-relaxed">
                    {content.link.title || preview.title}
                  </h4>
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2 leading-relaxed">
                    {content.link.description || preview.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-xs text-gaming-neon-blue">
                      <ExternalLink className="h-3 w-3 mr-1" />
                      {preview.siteName || new URL(content.link.url).hostname}
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-xs hover:text-gaming-neon-blue group-hover:bg-gaming-neon-blue/10"
                    >
                      Abrir Link
                    </Button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Engagement */}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <div className="flex items-center space-x-1">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleLike}
              className={`space-x-2 transition-colors duration-200 ${realIsLiked ? 'text-red-500 hover:text-red-600' : 'text-muted-foreground hover:text-red-500'}`}
            >
              <Heart className={`h-4 w-4 transition-all duration-200 ${realIsLiked ? 'fill-current' : ''}`} />
              <span>{realLikesCount}</span>
            </Button>
            
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setShowComments(!showComments)}
              className="space-x-2 hover:text-gaming-neon-blue"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{realCommentsCount}</span>
            </Button>
            
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="space-x-2 hover:text-gaming-neon-green">
                  <Share2 className="h-4 w-4" />
                  <span>{sharesCount}</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-56 bg-gaming-surface border-border/50">
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Compartilhar</h4>
                  <div className="space-y-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleShare('copy')}
                      className="w-full justify-start text-sm"
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copiar link
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleShare('external')}
                      className="w-full justify-start text-sm"
                    >
                      <Globe className="h-4 w-4 mr-2" />
                      Link público
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
          
          <Button 
            variant="ghost" 
            size="icon"
            onClick={handleBookmark}
            className={`h-8 w-8 transition-colors ${isBookmarked ? 'text-gaming-neon-purple' : 'hover:text-gaming-neon-purple'}`}
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </Button>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="pt-4 border-t border-border/50 mt-4 space-y-4">
            {/* Comment Input */}
            <div className="flex space-x-3">
              <div className="h-8 w-8 rounded-full bg-gradient-primary flex items-center justify-center text-xs">
                Y
              </div>
              <div className="flex-1 space-y-2">
                <Textarea
                  placeholder="Escreva um comentário..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="bg-gaming-dark border-border/50 resize-none"
                  rows={2}
                />
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    onClick={handleComment}
                    disabled={!newComment.trim()}
                    className="bg-gaming-neon-blue hover:bg-gaming-neon-blue/80"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Comentar
                  </Button>
                </div>
              </div>
            </div>

            {/* Comments List */}
            <div className="space-y-3">
              {realComments && realComments.length > 0 ? (
                realComments.map((comment) => (
                  <div key={comment.id} className="flex space-x-3">
                    <div className="relative">
                      {comment.profiles?.avatar_url ? (
                        <img 
                          src={comment.profiles.avatar_url} 
                          alt={comment.profiles.display_name || 'User'}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-gradient-primary flex items-center justify-center text-xs">
                          {comment.profiles?.display_name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="bg-gaming-dark rounded-lg p-3">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium text-sm">
                            {comment.profiles?.display_name || 'Usuário'}
                          </span>
                          <Badge className="text-xs bg-gaming-neon-blue/20 text-gaming-neon-blue">
                            {comment.profiles?.gamification_level || 1}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatCommentTime(comment.created_at)}
                          </span>
                        </div>
                        <p className="text-sm text-foreground">{comment.content}</p>
                      </div>
                      
                      <div className="flex items-center space-x-2 mt-2">
                        {user && comment.user_id === user.id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteComment(comment.id)}
                            className="text-xs px-2 hover:text-red-500"
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            Excluir
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  <p className="text-sm">Nenhum comentário ainda. Seja o primeiro a comentar!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent className="bg-gaming-surface border-border/50">
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir Postagem</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir esta postagem? Esta ação não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeletePost}
                className="bg-destructive hover:bg-destructive/80"
              >
                Sim, excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Report Modal */}
        <Dialog open={showReportModal} onOpenChange={setShowReportModal}>
          <DialogContent className="bg-gaming-surface border-border/50 max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                <Flag className="h-5 w-5 text-orange-500" />
                <span>Denunciar Postagem</span>
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="report-reason">Motivo da denúncia</Label>
                <Select value={reportReason} onValueChange={setReportReason}>
                  <SelectTrigger className="bg-gaming-dark border-border/50">
                    <SelectValue placeholder="Selecione o motivo" />
                  </SelectTrigger>
                  <SelectContent className="bg-gaming-surface border-border/50">
                    <SelectItem value="spam">Spam</SelectItem>
                    <SelectItem value="inappropriate">Conteúdo impróprio</SelectItem>
                    <SelectItem value="harassment">Assédio ou bullying</SelectItem>
                    <SelectItem value="fake">Informação falsa</SelectItem>
                    <SelectItem value="violence">Violência ou conteúdo perigoso</SelectItem>
                    <SelectItem value="copyright">Violação de direitos autorais</SelectItem>
                    <SelectItem value="other">Outro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowReportModal(false)}>
                Cancelar
              </Button>
              <Button
                onClick={handleReportPost}
                disabled={!reportReason}
                className="bg-orange-500 hover:bg-orange-600"
              >
                Enviar Denúncia
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Image View Modal */}
        {content.image && (
          <ImageViewModal
            isOpen={showImageModal}
            onClose={() => setShowImageModal(false)}
            imageUrl={content.image}
            imageAlt="Imagem do post"
          />
        )}
      </CardContent>
    </Card>
  );
}