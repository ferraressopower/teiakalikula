import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { MapPin, User, ThumbsUp, ThumbsDown, Star, MessageCircle, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HerbDiscovery, HerbComment } from "@/hooks/useHerbDiscoveries";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useState, useEffect } from "react";
import { Separator } from "@/components/ui/separator";
import { EmojiPicker } from "@/components/EmojiPicker";
import { useInputEmoji } from "@/hooks/useInputEmoji";

interface HerbDiscoveryDetailModalProps {
  discovery: HerbDiscovery | null;
  isOpen: boolean;
  onClose: () => void;
  onValidate?: (discoveryId: string, isPositive: boolean) => void;
  onGetComments?: (discoveryId: string) => Promise<HerbComment[]>;
  onAddComment?: (discoveryId: string, content: string) => Promise<any>;
  onDeleteDiscovery?: (discoveryId: string) => void;
  currentUserId?: string;
  userRole?: string;
}

export function HerbDiscoveryDetailModal({
  discovery,
  isOpen,
  onClose,
  onValidate,
  onGetComments,
  onAddComment,
  onDeleteDiscovery,
  currentUserId,
  userRole
}: HerbDiscoveryDetailModalProps) {
  const [comments, setComments] = useState<HerbComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const { inputRef, insertEmoji } = useInputEmoji(newComment, setNewComment);

  const handleValidation = (isPositive: boolean) => {
    if (!discovery) return;
    onValidate?.(discovery.id, isPositive);
  };

  const loadComments = async () => {
    if (!onGetComments || !discovery) return;
    setLoadingComments(true);
    try {
      const comments = await onGetComments(discovery.id);
      setComments(comments);
    } catch (error) {
      console.error('Error loading comments:', error);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !onAddComment || !discovery) return;
    
    try {
      await onAddComment(discovery.id, newComment.trim());
      setNewComment('');
      loadComments(); // Reload comments
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleDeleteDiscovery = async () => {
    if (!discovery || userRole !== 'admin') return;
    
    if (confirm('Tem certeza que deseja excluir esta descoberta? Esta ação não pode ser desfeita.')) {
      onDeleteDiscovery?.(discovery.id);
      onClose();
    }
  };

  useEffect(() => {
    if (isOpen && discovery) {
      loadComments();
    }
  }, [isOpen, discovery?.id]);

  if (!discovery) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] p-0">
        <ScrollArea className="max-h-[90vh]">
          <div className="p-6">
            <DialogHeader className="mb-4">
              <div className="flex items-start justify-between">
                <div>
                  <DialogTitle className="text-xl font-semibold">
                    {discovery.name_popular}
                  </DialogTitle>
                  {discovery.name_scientific && (
                    <p className="text-sm text-muted-foreground italic mt-1">
                      {discovery.name_scientific}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  {discovery.is_validated && (
                    <div className="flex items-center gap-1 text-green-600">
                      <Star size={16} fill="currentColor" />
                      <span className="text-sm font-medium">Validado</span>
                    </div>
                  )}
                  {userRole === 'admin' && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={handleDeleteDiscovery}
                      className="ml-2"
                    >
                      <Trash2 size={16} />
                    </Button>
                  )}
                </div>
              </div>
            </DialogHeader>

            {/* Fotos */}
            {discovery.photos && discovery.photos.length > 0 && (
              <div className="mb-6">
                <h3 className="font-medium mb-3">Fotos</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {discovery.photos.map((photo, index) => (
                    <div key={index} className="relative aspect-square">
                      <img
                        src={photo}
                        alt={`${discovery.name_popular} - Foto ${index + 1}`}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Descrição */}
            <div className="mb-6">
              <h3 className="font-medium mb-2">Descrição</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {discovery.description}
              </p>
            </div>

            {/* Usos */}
            {discovery.uses && (
              <div className="mb-6">
                <h3 className="font-medium mb-2">Modos de Uso</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {discovery.uses}
                </p>
              </div>
            )}

            {/* Parte utilizada */}
            {discovery.part_used && (
              <div className="mb-6">
                <h3 className="font-medium mb-2">Parte Utilizada</h3>
                <p className="text-sm text-muted-foreground">
                  {discovery.part_used}
                </p>
              </div>
            )}

            {/* Tags */}
            {discovery.tags && discovery.tags.length > 0 && (
              <div className="mb-6">
                <h3 className="font-medium mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {discovery.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Informações do registro */}
            <div className="mb-6 p-4 bg-muted/50 rounded-lg">
              <h3 className="font-medium mb-3">Informações do Registro</h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <MapPin size={14} />
                  <span>{discovery.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full overflow-hidden bg-gradient-to-br from-emerald-100 to-green-200 flex-shrink-0">
                    {discovery.profiles?.avatar_url ? (
                      <img
                        src={discovery.profiles.avatar_url}
                        alt={discovery.profiles.display_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-emerald-800 text-xs">
                        🌿
                      </div>
                    )}
                  </div>
                  <span>Registrado por: {discovery.profiles?.display_name || 'Usuário'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star size={14} />
                  <span>{discovery.validation_score} validações</span>
                </div>
              </div>
            </div>

            {/* Botões de validação */}
            {currentUserId && currentUserId !== discovery.user_id && (
              <div className="flex gap-3 pt-4 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleValidation(true)}
                  className="flex-1 flex items-center gap-2"
                >
                  <ThumbsUp size={16} />
                  Confirmar
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleValidation(false)}
                  className="flex-1 flex items-center gap-2"
                >
                  <ThumbsDown size={16} />
                  Contestar
                </Button>
              </div>
            )}

            {/* Seção de Comentários */}
            <Separator className="my-6" />
            <div>
              <div className="flex items-center gap-2 mb-4">
                <MessageCircle size={18} />
                <h3 className="font-medium">Comentários</h3>
              </div>

              {/* Lista de comentários */}
              <div className="space-y-4 mb-4 max-h-48 overflow-y-auto">
                {loadingComments ? (
                  <p className="text-sm text-muted-foreground">Carregando comentários...</p>
                ) : comments.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Ainda não há comentários. Seja o primeiro a comentar!</p>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="bg-muted/50 rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br from-emerald-100 to-green-200 flex-shrink-0">
                          {comment.profiles?.avatar_url ? (
                            <img
                              src={comment.profiles.avatar_url}
                              alt={comment.profiles.display_name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-emerald-800 text-xs">
                              🌿
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium">
                              {comment.profiles?.display_name || 'Usuário'}
                            </span>
                            {comment.user_id === discovery.user_id && (
                              <Badge variant="secondary" className="text-xs">
                                Autor
                              </Badge>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {new Date(comment.created_at).toLocaleDateString('pt-BR')}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {comment.content}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Campo para novo comentário */}
              {currentUserId && (
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <Input
                      ref={inputRef}
                      placeholder="Adicione um comentário..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
                      className="pr-10"
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      <EmojiPicker 
                        onEmojiSelect={insertEmoji}
                        className="h-6 w-6"
                      />
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={handleAddComment}
                    disabled={!newComment.trim()}
                  >
                    <Send size={16} />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}