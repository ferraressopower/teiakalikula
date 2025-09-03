import { useState, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useGroups } from "@/contexts/GroupContext";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { toast } from "@/components/ui/sonner";
import { Upload, X, Trash2, Image as ImageIcon, Check } from "lucide-react";

interface GroupImageUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentImage?: string;
  onSave: (imageFile: File | null) => void;
  groupName: string;
  groupId: string;
}

export function GroupImageUploadModal({ 
  isOpen, 
  onClose, 
  currentImage, 
  onSave, 
  groupName,
  groupId 
}: GroupImageUploadModalProps) {
  const { updateGroupCoverImage } = useGroups();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileSelect = useCallback((file: File) => {
    // Validar tipo de arquivo
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast("Formato não suportado", {
        description: "Apenas arquivos .jpg, .png e .webp são aceitos.",
      });
      return;
    }

    // Validar tamanho (5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB em bytes
    if (file.size > maxSize) {
      toast("Arquivo muito grande", {
        description: "O arquivo deve ter no máximo 5MB.",
      });
      return;
    }

    setSelectedFile(file);
    
    // Criar preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleSave = async () => {
    if (!selectedFile) {
      toast("Nenhuma imagem selecionada", {
        description: "Selecione uma imagem para continuar.",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // Simular delay de upload
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Atualizar a imagem de capa e gerar thumbnail automaticamente
      await updateGroupCoverImage(groupId, selectedFile);
      
      // Chamar o callback original se necessário
      onSave(selectedFile);
      
      toast("Imagem atualizada com sucesso!", {
        description: "A capa e miniatura do espaço foram atualizadas automaticamente.",
      });
      
      handleClose();
    } catch (error) {
      toast("Erro ao salvar imagem", {
        description: "Tente novamente em alguns momentos.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveCurrentImage = async () => {
    try {
      // Remover a imagem de capa e gerar fallback
      await updateGroupCoverImage(groupId, null);
      
      // Chamar o callback original se necessário
      onSave(null); // null indica remoção da imagem
      
      toast("Imagem removida", {
        description: "A capa foi removida e uma miniatura padrão foi gerada.",
      });
      handleClose();
    } catch (error) {
      toast("Erro ao remover imagem", {
        description: "Tente novamente em alguns momentos.",
      });
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setIsDragOver(false);
    onClose();
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl bg-gaming-surface border-gaming-accent">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-white">
            Alterar imagem do espaço
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Imagem atual */}
          {currentImage && !previewUrl && (
            <Card className="bg-gaming-dark border-gaming-accent">
              <CardContent className="p-4">
                <Label className="text-sm font-medium mb-2 block">Imagem atual</Label>
                <div className="relative">
                  <img
                    src={currentImage}
                    alt={`Capa do ${groupName}`}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Área de upload */}
          <Card className="bg-gaming-dark border-gaming-accent">
            <CardContent className="p-6">
              <Label className="text-sm font-medium mb-4 block">Nova imagem</Label>
              
              {!previewUrl ? (
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 ${
                    isDragOver 
                      ? 'border-gaming-neon-blue bg-gaming-neon-blue/10' 
                      : 'border-gaming-accent hover:border-gaming-neon-blue/50'
                  }`}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                >
                  <ImageIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">
                    {isDragOver ? 'Solte a imagem aqui' : 'Escolher imagem'}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Arraste e solte ou clique para selecionar
                  </p>
                  <p className="text-xs text-muted-foreground mb-4">
                    Formatos: JPG, PNG, WEBP • Máximo: 5MB
                  </p>
                  
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={handleFileInput}
                    className="hidden"
                    id="image-upload"
                  />
                  <Button asChild variant="gaming" className="mt-2">
                    <label htmlFor="image-upload" className="cursor-pointer">
                      <Upload className="h-4 w-4 mr-2" />
                      Escolher imagem
                    </label>
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      className="absolute top-2 right-2 bg-black/50 text-white hover:bg-black/70"
                      onClick={clearSelection}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      <p>{selectedFile?.name}</p>
                      <p>{selectedFile && (selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                    
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      onChange={handleFileInput}
                      className="hidden"
                      id="image-replace"
                    />
                    <Button asChild variant="outline" size="sm">
                      <label htmlFor="image-replace" className="cursor-pointer">
                        Trocar imagem
                      </label>
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Ações */}
          <div className="flex items-center justify-between">
            <div>
              {currentImage && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Excluir imagem atual
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="bg-gaming-surface border-gaming-accent">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-white">
                        Remover imagem de capa
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-muted-foreground">
                        Tem certeza que deseja remover a imagem de capa do espaço? 
                        Esta ação não pode ser desfeita.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="bg-gaming-dark border-gaming-accent text-white hover:bg-gaming-accent">
                        Cancelar
                      </AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={handleRemoveCurrentImage}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Sim, remover
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>

            <div className="flex space-x-3">
              <Button variant="ghost" onClick={handleClose}>
                Cancelar
              </Button>
              <Button 
                variant="gaming" 
                onClick={handleSave}
                disabled={!selectedFile || isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Salvando...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Salvar
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}