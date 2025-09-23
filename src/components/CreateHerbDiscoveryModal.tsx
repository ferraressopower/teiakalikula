import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Camera, MapPin, X, Plus } from 'lucide-react';
import { CreateDiscoveryData } from '@/hooks/useHerbDiscoveries';
import { toast } from 'sonner';

interface CreateHerbDiscoveryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateDiscoveryData) => Promise<void>;
  userLocation?: [number, number] | null;
}

const SUGGESTED_TAGS = [
  'chá', 'banho', 'medicinal', 'afro-brasileira', 'culinária',
  'defumação', 'cerrado', 'mata atlântica', 'amazônia',
  'digestiva', 'calmante', 'anti-inflamatória', 'cicatrizante'
];

export function CreateHerbDiscoveryModal({
  open,
  onOpenChange,
  onSubmit,
  userLocation
}: CreateHerbDiscoveryModalProps) {
  const [formData, setFormData] = useState<CreateDiscoveryData>({
    name_popular: '',
    name_scientific: '',
    description: '',
    location: '',
    latitude: userLocation?.[0],
    longitude: userLocation?.[1],
    photos: [],
    tags: [],
    uses: '',
    part_used: ''
  });
  const [loading, setLoading] = useState(false);
  const [newTag, setNewTag] = useState('');

  const handleSubmit = async () => {
    if (!formData.name_popular.trim() || !formData.description.trim() || !formData.location.trim()) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        ...formData,
        latitude: userLocation?.[0],
        longitude: userLocation?.[1]
      });
      
      // Resetar formulário
      setFormData({
        name_popular: '',
        name_scientific: '',
        description: '',
        location: '',
        latitude: userLocation?.[0],
        longitude: userLocation?.[1],
        photos: [],
        tags: [],
        uses: '',
        part_used: ''
      });
      setNewTag('');
      onOpenChange(false);
    } catch (error) {
      console.error('Error creating discovery:', error);
    } finally {
      setLoading(false);
    }
  };

  const addTag = (tag: string) => {
    const tagToAdd = tag.trim().toLowerCase();
    if (tagToAdd && !formData.tags.includes(tagToAdd)) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagToAdd]
      }));
    }
    setNewTag('');
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    // Simular upload (em produção, usar um serviço real)
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const photoUrl = e.target?.result as string;
        if (photoUrl && formData.photos.length < 3) {
          setFormData(prev => ({
            ...prev,
            photos: [...prev.photos, photoUrl]
          }));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95%] max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-2xl">🌿</span>
            Adicionar Nova Descoberta
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Nome da planta */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name_popular">Nome Popular *</Label>
              <Input
                id="name_popular"
                placeholder="Ex: Arruda, Guiné, Boldo..."
                value={formData.name_popular}
                onChange={(e) => setFormData(prev => ({ ...prev, name_popular: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="name_scientific">Nome Científico</Label>
              <Input
                id="name_scientific"
                placeholder="Ex: Ruta graveolens"
                value={formData.name_scientific}
                onChange={(e) => setFormData(prev => ({ ...prev, name_scientific: e.target.value }))}
              />
            </div>
          </div>

          {/* Fotos */}
          <div>
            <Label>Fotos (até 3)</Label>
            <div className="space-y-3">
              {formData.photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {formData.photos.map((photo, index) => (
                    <div key={index} className="relative">
                      <img
                        src={photo}
                        alt={`Foto ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0"
                        onClick={() => removePhoto(index)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
              
              {formData.photos.length < 3 && (
                <div>
                  <input
                    type="file"
                    id="photos"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <label
                    htmlFor="photos"
                    className="flex items-center justify-center w-full h-24 border-2 border-dashed border-muted-foreground/25 rounded-lg cursor-pointer hover:border-muted-foreground/50 transition-colors"
                  >
                    <div className="text-center">
                      <Camera className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        Adicionar fotos
                      </span>
                    </div>
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Localização */}
          <div>
            <Label htmlFor="location">Localização *</Label>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <Input
                id="location"
                placeholder="Ex: Zona Sul - São Paulo, SP"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              📍 O pin será posicionado exatamente na sua localização GPS atual (precisão máxima)
            </p>
          </div>

          {/* Descrição */}
          <div>
            <Label htmlFor="description">Descrição *</Label>
            <Textarea
              id="description"
              placeholder="Conte sobre sua descoberta: onde encontrou, como identificou, características que observou..."
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="min-h-[100px]"
            />
          </div>

          {/* Uso e parte utilizada */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="uses">Como usar</Label>
              <Textarea
                id="uses"
                placeholder="Ex: Chá das folhas, banho de descarrego..."
                value={formData.uses}
                onChange={(e) => setFormData(prev => ({ ...prev, uses: e.target.value }))}
                className="min-h-[80px]"
              />
            </div>
            <div>
              <Label htmlFor="part_used">Parte utilizada</Label>
              <Textarea
                id="part_used"
                placeholder="Ex: Folhas, raiz, casca, frutos..."
                value={formData.part_used}
                onChange={(e) => setFormData(prev => ({ ...prev, part_used: e.target.value }))}
                className="min-h-[80px]"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <Label>Tags</Label>
            <div className="space-y-3">
              {/* Tags selecionadas */}
              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {tag}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="ml-1 h-auto p-0 w-4 h-4"
                        onClick={() => removeTag(tag)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  ))}
                </div>
              )}

              {/* Adicionar nova tag */}
              <div className="flex gap-2">
                <Input
                  placeholder="Digite uma tag personalizada..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag(newTag);
                    }
                  }}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addTag(newTag)}
                  disabled={!newTag.trim()}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {/* Tags sugeridas */}
              <div>
                <p className="text-sm text-muted-foreground mb-2">Tags sugeridas:</p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_TAGS.filter(tag => !formData.tags.includes(tag)).map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="cursor-pointer hover:bg-primary hover:text-primary-foreground text-xs"
                      onClick={() => addTag(tag)}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Botões */}
          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={loading || !formData.name_popular.trim() || !formData.description.trim() || !formData.location.trim()}
              className="flex-1"
            >
              {loading ? 'Cadastrando...' : 'Cadastrar Descoberta'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}