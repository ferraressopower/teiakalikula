import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  ThumbsUp, 
  ThumbsDown, 
  MessageCircle, 
  MapPin, 
  Calendar,
  Star,
  Tag,
  Leaf,
  Send
} from 'lucide-react';
import { HerbDiscovery, HerbComment, useHerbDiscoveries } from '@/hooks/useHerbDiscoveries';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface HerbDiscoveryCardProps {
  discovery: HerbDiscovery;
  onValidate?: (discoveryId: string, isPositive: boolean) => void;
}

export function HerbDiscoveryCard({ discovery, onValidate }: HerbDiscoveryCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<HerbComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [regionalName, setRegionalName] = useState('');
  const [region, setRegion] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [userValidation, setUserValidation] = useState<any>(null);
  
  const { getDiscoveryComments, addComment, getUserValidation } = useHerbDiscoveries();
  const { user } = useAuth();

  const handleShowComments = async () => {
    if (!showComments) {
      setLoadingComments(true);
      try {
        const fetchedComments = await getDiscoveryComments(discovery.id);
        setComments(fetchedComments);
        
        // Verificar se usuário já validou
        const validation = await getUserValidation(discovery.id);
        setUserValidation(validation);
      } catch (error) {
        console.error('Error loading comments:', error);
      }
      setLoadingComments(false);
    }
    setShowComments(!showComments);
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    
    try {
      await addComment(discovery.id, newComment);
      setNewComment('');
      // Recarregar comentários
      const updatedComments = await getDiscoveryComments(discovery.id);
      setComments(updatedComments);
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleValidation = (isPositive: boolean) => {
    if (userValidation) {
      toast.error('Você já validou esta descoberta');
      return;
    }
    onValidate?.(discovery.id, isPositive);
  };

  const getValidationIcon = () => {
    if (discovery.is_validated) {
      return <Star className="h-4 w-4 text-yellow-500" />;
    }
    return null;
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "d 'de' MMMM, yyyy", { locale: ptBR });
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={discovery.profiles?.avatar_url} />
              <AvatarFallback>
                {discovery.profiles?.display_name?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-lg">{discovery.name_popular}</h3>
                {getValidationIcon()}
              </div>
              {discovery.name_scientific && (
                <p className="text-sm text-muted-foreground italic">
                  {discovery.name_scientific}
                </p>
              )}
              <p className="text-sm text-muted-foreground">
                Por {discovery.profiles?.display_name || 'Usuário'} • {formatDate(discovery.created_at)}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant={discovery.is_validated ? "default" : "secondary"}>
              {discovery.validation_score} votos
            </Badge>
            {discovery.is_validated && (
              <Badge variant="outline" className="text-green-600 border-green-600">
                Validado
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Fotos */}
        {discovery.photos && discovery.photos.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {discovery.photos.map((photo, index) => (
              <img
                key={index}
                src={photo}
                alt={`${discovery.name_popular} ${index + 1}`}
                className="w-full h-32 object-cover rounded-lg"
              />
            ))}
          </div>
        )}

        {/* Descrição */}
        <div>
          <p className="text-sm leading-relaxed">{discovery.description}</p>
        </div>

        {/* Uso e parte utilizada */}
        {(discovery.uses || discovery.part_used) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            {discovery.uses && (
              <div>
                <span className="font-medium text-muted-foreground">Uso:</span>
                <p>{discovery.uses}</p>
              </div>
            )}
            {discovery.part_used && (
              <div>
                <span className="font-medium text-muted-foreground">Parte utilizada:</span>
                <p>{discovery.part_used}</p>
              </div>
            )}
          </div>
        )}

        {/* Tags */}
        {discovery.tags && discovery.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {discovery.tags.map((tag, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                <Tag className="h-3 w-3 mr-1" />
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Localização */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span>{discovery.location}</span>
        </div>

        {/* Ações */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleValidation(true)}
              disabled={!!userValidation}
              className={userValidation?.is_positive === true ? "bg-green-50 border-green-200" : ""}
            >
              <ThumbsUp className="h-4 w-4 mr-1" />
              Confirmar
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleValidation(false)}
              disabled={!!userValidation}
              className={userValidation?.is_positive === false ? "bg-red-50 border-red-200" : ""}
            >
              <ThumbsDown className="h-4 w-4 mr-1" />
              Contestar
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleShowComments}
            >
              <MessageCircle className="h-4 w-4 mr-1" />
              Comentários
            </Button>
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Leaf className="h-4 w-4 mr-1" />
                Nome Regional
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Adicionar Nome Regional</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="regionalName">Nome na sua região</Label>
                  <Input
                    id="regionalName"
                    placeholder="Ex: Pinhão Roxo, Erva de Bicho..."
                    value={regionalName}
                    onChange={(e) => setRegionalName(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="region">Região/Estado</Label>
                  <Input
                    id="region"
                    placeholder="Ex: Interior de São Paulo, Nordeste..."
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                  />
                </div>
                <Button 
                  onClick={() => {
                    // TODO: Implementar adição de nome regional
                    toast.success('Nome regional adicionado!');
                  }}
                  disabled={!regionalName.trim() || !region.trim()}
                >
                  Adicionar Nome
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Comentários */}
        {showComments && (
          <div className="border-t pt-4 space-y-4">
            {loadingComments ? (
              <div className="text-center text-sm text-muted-foreground">
                Carregando comentários...
              </div>
            ) : (
              <>
                {comments.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center">
                    Nenhum comentário ainda. Seja o primeiro!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={comment.profiles?.avatar_url} />
                          <AvatarFallback className="text-xs">
                            {comment.profiles?.display_name?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">
                              {comment.profiles?.display_name || 'Usuário'}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(comment.created_at)}
                            </span>
                          </div>
                          <p className="text-sm mt-1">{comment.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Adicionar comentário */}
                {user && (
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Adicione um comentário sobre esta descoberta..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="min-h-[80px]"
                    />
                    <Button
                      onClick={handleAddComment}
                      disabled={!newComment.trim()}
                      size="sm"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}