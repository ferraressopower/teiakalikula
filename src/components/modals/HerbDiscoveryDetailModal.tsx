import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { MapPin, User, ThumbsUp, ThumbsDown, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HerbDiscovery } from "@/hooks/useHerbDiscoveries";
import { ScrollArea } from "@/components/ui/scroll-area";

interface HerbDiscoveryDetailModalProps {
  discovery: HerbDiscovery | null;
  isOpen: boolean;
  onClose: () => void;
  onValidate?: (discoveryId: string, isPositive: boolean) => void;
  currentUserId?: string;
}

export function HerbDiscoveryDetailModal({
  discovery,
  isOpen,
  onClose,
  onValidate,
  currentUserId
}: HerbDiscoveryDetailModalProps) {
  if (!discovery) return null;

  const handleValidation = (isPositive: boolean) => {
    onValidate?.(discovery.id, isPositive);
  };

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
                {discovery.is_validated && (
                  <div className="flex items-center gap-1 text-green-600">
                    <Star size={16} fill="currentColor" />
                    <span className="text-sm font-medium">Validado</span>
                  </div>
                )}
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
                  <User size={14} />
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
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}