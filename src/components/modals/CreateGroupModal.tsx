import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface CreateGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGroupCreated?: (group: any) => void;
}

export function CreateGroupModal({ open, onOpenChange, onGroupCreated }: CreateGroupModalProps) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    isPrivate: false,
    thumbnail: "",
    imageFile: null as File | null,
  });
  const [isLoading, setIsLoading] = useState(false);

  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    (async () => {
      const { data, error } = await supabase
        .from('group_categories')
        .select('name')
        .eq('is_active', true)
        .order('name', { ascending: true });
      if (error) {
        console.error('Erro ao carregar categorias:', error);
      } else {
        setCategories((data || []).map((c: any) => c.name));
      }
    })();
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.description.trim() || !formData.category) {
      toast.error("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    if (!user) {
      toast.error("Você precisa estar logado para criar um espaço.");
      return;
    }

    setIsLoading(true);

    try {
      let coverImageUrl = null;
      
      // Upload image if selected
      if (formData.imageFile) {
        const fileName = `group-${Date.now()}-${formData.imageFile.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('groups')
          .upload(`covers/${fileName}`, formData.imageFile);

        if (uploadError) throw uploadError;

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('groups')
          .getPublicUrl(`covers/${fileName}`);
        
        coverImageUrl = urlData.publicUrl;
      }

      // Create group in Supabase
      const { data: newGroup, error } = await supabase
        .from('groups')
        .insert([
          {
            name: formData.name,
            description: formData.description,
            cover_image: coverImageUrl,
            created_by: user.id,
            category: formData.category,
          }
        ])
        .select()
        .single();

      if (error) {
        throw error;
      }

      // Convert to frontend format for the callback
      const groupForCallback = {
        id: newGroup.id,
        name: newGroup.name,
        description: newGroup.description || '',
        members: 1,
        category: formData.category,
        thumbnail: newGroup.cover_image || "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&h=400&fit=crop",
        isPrivate: formData.isPrivate,
        isJoined: true, // Creator automatically joins
        isAdmin: true, // Creator is admin
      };

      onGroupCreated?.(groupForCallback);
      
      toast.success(`O espaço "${formData.name}" foi criado com sucesso!`);

      // Reset form
      setFormData({
        name: "",
        description: "",
        category: "",
        isPrivate: false,
        thumbnail: "",
        imageFile: null,
      });
      
      onOpenChange(false);
    } catch (error) {
      console.error('Error creating group:', error);
      toast.error("Erro ao criar espaço. Verifique suas permissões.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
          toast.error("A imagem deve ter no máximo 5MB");
          return;
        }
        
        // Validate file type
        if (!file.type.startsWith('image/')) {
          toast.error("Por favor, selecione apenas arquivos de imagem");
          return;
        }
        
        // Create preview URL
        const previewUrl = URL.createObjectURL(file);
        setFormData(prev => ({ ...prev, thumbnail: previewUrl, imageFile: file }));
        
        toast.success("Imagem selecionada com sucesso!");
      }
    };
    input.click();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-gaming-surface border-gaming-accent">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold bg-gradient-neon bg-clip-text text-transparent">
            Criar Novo Espaço
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            {/* Nome do Grupo */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">
                Nome do Espaço *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ex: Desenvolvedores React"
                className="bg-gaming-dark border-gaming-accent"
                maxLength={50}
              />
              <p className="text-xs text-muted-foreground">
                {formData.name.length}/50 caracteres
              </p>
            </div>

            {/* Descrição */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium">
                Descrição *
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Descreva sobre o que é o espaço, suas regras e objetivos..."
                className="bg-gaming-dark border-gaming-accent min-h-[100px]"
                maxLength={300}
              />
              <p className="text-xs text-muted-foreground">
                {formData.description.length}/300 caracteres
              </p>
            </div>

            {/* Categoria */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Categoria *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
              >
                <SelectTrigger className="bg-gaming-dark border-gaming-accent">
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent className="bg-gaming-surface border-gaming-accent z-50">
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Imagem de Capa */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Imagem de Capa</Label>
              <div className="flex gap-4">
                {formData.thumbnail ? (
                  <div className="relative">
                    <img
                      src={formData.thumbnail}
                      alt="Preview"
                      className="w-20 h-20 object-cover rounded-lg border border-gaming-accent"
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="destructive"
                      className="absolute -top-2 -right-2 h-6 w-6"
                      onClick={() => setFormData(prev => ({ ...prev, thumbnail: "", imageFile: null }))}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="w-20 h-20 border-2 border-dashed border-gaming-accent rounded-lg flex items-center justify-center">
                    <Upload className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleImageUpload}
                    className="w-full border-gaming-accent"
                  >
                    {formData.thumbnail ? "Alterar Imagem" : "Carregar Imagem"}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-1">
                    Recomendado: 400x300px, máximo 2MB
                  </p>
                </div>
              </div>
            </div>

            {/* Visibilidade */}
            <div className="flex items-center justify-between p-4 bg-gaming-dark rounded-lg border border-gaming-accent">
              <div className="space-y-1">
                <Label className="text-sm font-medium">Espaço Privado</Label>
                <p className="text-xs text-muted-foreground">
                  Espaços privados requerem aprovação para entrada
                </p>
              </div>
              <Switch
                checked={formData.isPrivate}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isPrivate: checked }))}
              />
            </div>
          </div>

          {/* Botões */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gaming-accent">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="gaming"
              disabled={isLoading}
              className="min-w-[120px]"
            >
              {isLoading ? "Criando..." : "Criar Espaço"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}