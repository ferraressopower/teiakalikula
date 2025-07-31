import { useState, useEffect } from "react";
import { Edit, Upload, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useUserProfileContext } from "@/contexts/UserProfileContext";

const profileSchema = z.object({
  display_name: z.string().min(1, "Nome é obrigatório"),
  avatar_url: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface EditProfileModalProps {
  children: React.ReactNode;
}

export function EditProfileModal({ children }: EditProfileModalProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const { user } = useAuth();
  const { toast } = useToast();
  const { userProfile, refreshProfile, getUserAvatar, getDisplayName, isAvatarImage } = useUserProfileContext();

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      display_name: "",
      avatar_url: "",
    },
  });

  useEffect(() => {
    if (userProfile) {
      form.reset({
        display_name: userProfile.display_name || "",
        avatar_url: userProfile.avatar_url || "",
      });
    }
  }, [userProfile, form]);

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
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
      
      // Validate file size (5MB max)
      const maxSize = 5 * 1024 * 1024; // 5MB in bytes
      if (file.size > maxSize) {
        toast({
          title: "Arquivo muito grande",
          description: "A imagem deve ter no máximo 5MB.",
          variant: "destructive",
        });
        return;
      }
      
      setAvatarFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const uploadAvatar = async (): Promise<string | null> => {
    if (!avatarFile || !user) {
      console.log('No avatar file or user:', { avatarFile, user });
      return null;
    }

    console.log('Starting upload process...', { fileName: avatarFile.name, fileSize: avatarFile.size });

    const fileExt = avatarFile.name.split('.').pop();
    const fileName = `${user.id}_${Date.now()}.${fileExt}`;
    const filePath = `avatars/${fileName}`; // Use the folder structure that worked before

    try {
      console.log('Uploading to path:', filePath);
      
      // Upload new avatar directly without trying to list/delete existing files
      const { data, error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, avatarFile, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) {
        console.error('Upload error details:', uploadError);
        throw new Error(`Upload failed: ${uploadError.message}`);
      }

      console.log('Upload successful:', data);

      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      console.log('Public URL generated:', urlData.publicUrl);
      return urlData.publicUrl;
    } catch (error: any) {
      console.error('Error in uploadAvatar:', error);
      throw error;
    }
  };

  const onSubmit = async (data: ProfileFormData) => {
    if (!user) {
      console.error('No user found');
      return;
    }
    
    console.log('Form submission started:', data);
    setIsLoading(true);
    
    try {
      let avatarUrl = data.avatar_url;

      // Upload new avatar if selected
      if (avatarFile) {
        console.log('Uploading new avatar...');
        try {
          avatarUrl = await uploadAvatar();
          console.log('Avatar uploaded, URL:', avatarUrl);
          if (!avatarUrl) {
            throw new Error('Falha no upload da imagem');
          }
        } catch (uploadError) {
          console.error('Error uploading avatar:', uploadError);
          toast({
            title: "Erro no upload",
            description: "Falha ao salvar a imagem. Verifique e tente novamente.",
            variant: "destructive",
          });
          return;
        }
      }

      console.log('Updating profile in database...', { user_id: user.id, display_name: data.display_name, avatar_url: avatarUrl });

      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: data.display_name,
          avatar_url: avatarUrl,
        })
        .eq('user_id', user.id);

      if (error) {
        console.error('Database update error:', error);
        throw error;
      }

      console.log('Profile updated successfully');

      toast({
        title: "Perfil atualizado com sucesso!",
        description: "Suas informações foram salvas e sincronizadas.",
      });

      // Force refresh profile data to ensure real-time sync
      await refreshProfile();
      
      setOpen(false);
      setAvatarFile(null);
      setPreviewUrl(null);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Erro",
        description: "Falha ao salvar a imagem ou nome. Verifique e tente novamente.",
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
      
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Perfil</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Avatar Section */}
            <div className="flex flex-col items-center space-y-4">
              <Avatar className="h-20 w-20">
                {previewUrl ? (
                  <AvatarImage src={previewUrl} alt="Preview" />
                ) : isAvatarImage() ? (
                  <AvatarImage src={getUserAvatar()} alt="Profile" />
                ) : null}
                <AvatarFallback className="bg-gradient-primary text-primary-foreground text-lg font-medium">
                  {previewUrl ? <User className="h-8 w-8" /> : getUserAvatar()}
                </AvatarFallback>
              </Avatar>
              
              <div>
                <Label htmlFor="avatar-upload" className="cursor-pointer">
                  <Button type="button" variant="outline" size="sm" asChild>
                    <span>
                      <Upload className="mr-2 h-4 w-4" />
                      Alterar Foto
                    </span>
                  </Button>
                </Label>
                <Input
                  id="avatar-upload"
                  type="file"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>
            </div>

            {/* Form Fields */}
            <FormField
              control={form.control}
              name="display_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome de Exibição</FormLabel>
                  <FormControl>
                    <Input placeholder="Seu nome" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Salvando..." : "Salvar"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}