import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Upload, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CreateGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGroupCreated?: (group: any) => void;
}

export function CreateGroupModal({ open, onOpenChange, onGroupCreated }: CreateGroupModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    isPrivate: false,
    thumbnail: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const categories = ["Tecnologia", "Gaming", "Design", "Startups", "Marketing", "Educação"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.description.trim() || !formData.category) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos obrigatórios.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Simula criação do grupo (aqui integraria com a API)
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newGroup = {
        id: Date.now(),
        name: formData.name,
        description: formData.description,
        category: formData.category,
        isPrivate: formData.isPrivate,
        thumbnail: formData.thumbnail || "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&h=300&fit=crop",
        members: 1,
        isJoined: true,
      };

      onGroupCreated?.(newGroup);
      
      toast({
        title: "Grupo criado com sucesso!",
        description: `O grupo "${formData.name}" foi criado e está disponível na comunidade.`,
      });

      // Reset form
      setFormData({
        name: "",
        description: "",
        category: "",
        isPrivate: false,
        thumbnail: "",
      });
      
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Erro ao criar grupo",
        description: "Ocorreu um erro ao criar o grupo. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = () => {
    // Simulação de upload de imagem
    const mockImageUrl = "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&h=300&fit=crop";
    setFormData(prev => ({ ...prev, thumbnail: mockImageUrl }));
    
    toast({
      title: "Imagem carregada",
      description: "A imagem de capa foi definida com sucesso.",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-gaming-surface border-gaming-accent">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold bg-gradient-neon bg-clip-text text-transparent">
            Criar Novo Grupo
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
              {isLoading ? "Criando..." : "Criar Grupo"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}