import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Upload, X, Settings } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Group } from "@/contexts/GroupContext";

interface EditGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group: Group | null;
  onGroupUpdated?: (group: Group) => void;
}

export function EditGroupModal({ open, onOpenChange, group, onGroupUpdated }: EditGroupModalProps) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: group?.name || "",
    description: group?.description || "",
    category: group?.category || "",
    isPrivate: group?.isPrivate || false,
    thumbnail: group?.thumbnail || "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const categories = ["Tecnologia", "Gaming", "Design", "Startups", "Marketing", "Educação"];

  // Update form when group changes
  useEffect(() => {
    if (group) {
      setFormData({
        name: group.name,
        description: group.description,
        category: group.category,
        isPrivate: group.isPrivate,
        thumbnail: group.thumbnail,
      });
    }
  }, [group]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.description.trim() || !formData.category) {
      toast.error("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    if (!user || !group) {
      toast.error("Erro: dados insuficientes para editar o grupo.");
      return;
    }

    setIsLoading(true);

    try {
      // Update group in Supabase
      const { data: updatedGroup, error } = await supabase
        .from('groups')
        .update({
          name: formData.name,
          description: formData.description,
          cover_image: formData.thumbnail || null,
        })
        .eq('id', group.id)
        .select()
        .single();

      if (error) {
        throw error;
      }

      // Convert to frontend format for the callback
      const groupForCallback: Group = {
        ...group,
        name: updatedGroup.name,
        description: updatedGroup.description || '',
        category: formData.category,
        thumbnail: updatedGroup.cover_image || group.thumbnail,
        isPrivate: formData.isPrivate,
      };

      onGroupUpdated?.(groupForCallback);
      
      toast.success(`O grupo "${formData.name}" foi atualizado com sucesso!`);
      
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating group:', error);
      toast.error("Erro ao atualizar grupo. Verifique suas permissões.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = () => {
    // Simulação de upload de imagem
    const mockImageUrl = "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&h=300&fit=crop";
    setFormData(prev => ({ ...prev, thumbnail: mockImageUrl }));
    
    toast.success("A imagem de capa foi definida com sucesso.");
  };

  if (!group) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-gaming-surface border-gaming-accent">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold bg-gradient-neon bg-clip-text text-transparent flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Editar Grupo
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            {/* Nome do Grupo */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">
                Nome do Grupo *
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
                placeholder="Descreva sobre o que é o grupo, suas regras e objetivos..."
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
                <SelectContent>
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
                      onClick={() => setFormData(prev => ({ ...prev, thumbnail: "" }))}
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
                <Label className="text-sm font-medium">Grupo Privado</Label>
                <p className="text-xs text-muted-foreground">
                  Grupos privados requerem aprovação para entrada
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
              {isLoading ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}