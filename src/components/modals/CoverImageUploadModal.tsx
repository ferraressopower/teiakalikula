
import { useState } from "react";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface CoverImageUploadModalProps {
  children: React.ReactNode;
  onImageUploaded: (url: string) => void;
  currentCoverUrl?: string;
}

export function CoverImageUploadModal({ children, onImageUploaded, currentCoverUrl }: CoverImageUploadModalProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const { user } = useAuth();
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!validTypes.includes(file.type)) {
        toast({
          title: "Formato não suportado",
          description: "Envie um arquivo JPG ou PNG.",
          variant: "destructive",
        });
        return;
      }
      
      // Validate file size (10MB max for cover images)
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        toast({
          title: "Arquivo muito grande",
          description: "A imagem deve ter no máximo 10MB.",
          variant: "destructive",
        });
        return;
      }
      
      setCoverFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const uploadCoverImage = async (): Promise<string | null> => {
    if (!coverFile || !user) return null;

    const fileExt = coverFile.name.split('.').pop();
    const fileName = `${user.id}_cover_${Date.now()}.${fileExt}`;
    const filePath = `covers/${fileName}`;

    try {
      const { data, error: uploadError } = await supabase.storage
        .from('avatars') // Using existing bucket
        .upload(filePath, coverFile, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) {
        throw new Error(`Upload failed: ${uploadError.message}`);
      }

      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      return urlData.publicUrl;
    } catch (error: any) {
      console.error('Error in uploadCoverImage:', error);
      throw error;
    }
  };

  const handleUpload = async () => {
    if (!user || !coverFile) return;
    
    setIsLoading(true);
    
    try {
      const coverUrl = await uploadCoverImage();
      if (!coverUrl) {
        throw new Error('Falha no upload da imagem');
      }

      const { error } = await supabase
        .from('profiles')
        .update({ cover_image: coverUrl })
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Capa atualizada com sucesso!",
        description: "Sua imagem de capa foi salva.",
      });

      onImageUploaded(coverUrl);
      setOpen(false);
      setCoverFile(null);
      setPreviewUrl(null);
    } catch (error) {
      console.error('Error updating cover:', error);
      toast({
        title: "Erro",
        description: "Falha ao salvar a imagem de capa. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveCover = async () => {
    if (!user) return;
    
    setIsLoading(true);
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ cover_image: null })
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Capa removida",
        description: "Sua imagem de capa foi removida.",
      });

      onImageUploaded('');
      setOpen(false);
    } catch (error) {
      console.error('Error removing cover:', error);
      toast({
        title: "Erro",
        description: "Falha ao remover a imagem de capa. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Alterar Imagem de Capa</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Current/Preview Image */}
          <div className="relative">
            <div className="w-full h-32 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-lg overflow-hidden">
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
              ) : currentCoverUrl ? (
                <img src={currentCoverUrl} alt="Current cover" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <Upload className="h-8 w-8" />
                </div>
              )}
            </div>
          </div>

          {/* File Upload */}
          <div>
            <Label htmlFor="cover-upload" className="cursor-pointer">
              <Button type="button" variant="outline" size="sm" asChild>
                <span>
                  <Upload className="mr-2 h-4 w-4" />
                  Escolher Nova Imagem
                </span>
              </Button>
            </Label>
            <Input
              id="cover-upload"
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-between pt-4">
            <div>
              {currentCoverUrl && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleRemoveCover}
                  disabled={isLoading}
                >
                  <X className="mr-2 h-4 w-4" />
                  Remover Capa
                </Button>
              )}
            </div>
            <div className="space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button 
                onClick={handleUpload} 
                disabled={isLoading || !coverFile}
              >
                {isLoading ? "Salvando..." : "Salvar"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
