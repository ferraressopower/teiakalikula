import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card } from '@/components/ui/card';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { useMemberArea, MemberBanner } from '@/hooks/useMemberArea';
import { ImageUploadField } from '@/components/ImageUploadField';
import { BANNER_DIMENSIONS } from '@/utils/imageUpload';

interface ManageBannersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ManageBannersModal({ isOpen, onClose }: ManageBannersModalProps) {
  const { fetchAllBannersAdmin, createBanner, updateBanner, deleteBanner } = useMemberArea();
  const [banners, setBanners] = useState<MemberBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [newBanner, setNewBanner] = useState({
    title: '',
    image_url: '',
    link_url: '',
    is_active: true,
    display_order: 0
  });

  useEffect(() => {
    if (isOpen) {
      loadBanners();
    }
  }, [isOpen]);

  const loadBanners = async () => {
    setLoading(true);
    const data = await fetchAllBannersAdmin();
    setBanners(data);
    setLoading(false);
  };

  const handleCreateBanner = async () => {
    if (!newBanner.title || !newBanner.image_url) return;

    await createBanner({
      ...newBanner,
      display_order: banners.length + 1
    });

    setNewBanner({
      title: '',
      image_url: '',
      link_url: '',
      is_active: true,
      display_order: 0
    });

    loadBanners();
  };

  const handleUpdateBanner = async (id: string, updates: Partial<MemberBanner>) => {
    await updateBanner(id, updates);
    loadBanners();
  };

  const handleDeleteBanner = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este banner?')) {
      await deleteBanner(id);
      loadBanners();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gerenciar Banners</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* New Banner Form */}
          <Card className="p-4">
            <h3 className="font-medium mb-3">Adicionar Novo Banner</h3>
            <div className="space-y-4">
              <div>
                <Label>Título</Label>
                <Input
                  value={newBanner.title}
                  onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
                  placeholder="Título do banner"
                />
              </div>
              
              <ImageUploadField
                label="Imagem do Banner"
                dimensions={BANNER_DIMENSIONS}
                folder="banners"
                value={newBanner.image_url}
                onChange={(url) => setNewBanner({ ...newBanner, image_url: url })}
              />
              
              <div>
                <Label>Link de destino (opcional)</Label>
                <Input
                  value={newBanner.link_url}
                  onChange={(e) => setNewBanner({ ...newBanner, link_url: e.target.value })}
                  placeholder="/learning ou https://..."
                />
              </div>
              <Button onClick={handleCreateBanner} disabled={!newBanner.title || !newBanner.image_url}>
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Banner
              </Button>
            </div>
          </Card>

          {/* Existing Banners */}
          <div className="space-y-3">
            <h3 className="font-medium">Banners Existentes</h3>
            {loading ? (
              <p className="text-muted-foreground text-sm">Carregando...</p>
            ) : banners.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nenhum banner criado ainda</p>
            ) : (
              banners.map((banner) => (
                <Card key={banner.id} className="p-4">
                  <div className="flex items-start gap-4">
                    <GripVertical className="h-5 w-5 text-muted-foreground mt-1 cursor-move" />
                    
                    <div className="flex-1 space-y-2">
                      <Input
                        value={banner.title}
                        onChange={(e) => handleUpdateBanner(banner.id, { title: e.target.value })}
                        placeholder="Título"
                      />
                      <Input
                        value={banner.image_url}
                        onChange={(e) => handleUpdateBanner(banner.id, { image_url: e.target.value })}
                        placeholder="URL da imagem"
                      />
                      <Input
                        value={banner.link_url || ''}
                        onChange={(e) => handleUpdateBanner(banner.id, { link_url: e.target.value })}
                        placeholder="Link (opcional)"
                      />
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={banner.is_active}
                            onCheckedChange={(checked) => handleUpdateBanner(banner.id, { is_active: checked })}
                          />
                          <span className="text-sm text-muted-foreground">
                            {banner.is_active ? 'Ativo' : 'Inativo'}
                          </span>
                        </div>
                        
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteBanner(banner.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Preview */}
                    <div className="w-24 h-16 rounded overflow-hidden bg-muted flex-shrink-0">
                      {banner.image_url && (
                        <img
                          src={banner.image_url}
                          alt={banner.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
