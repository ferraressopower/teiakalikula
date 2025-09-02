
import { supabase } from "@/integrations/supabase/client";

export function useStorage() {
  const upload = async (file: File, path: string): Promise<string | null> => {
    // Tenta fazer upload; se já existir (upsert), apenas retorna a URL pública
    const { error } = await supabase.storage.from("posts").upload(path, file, {
      upsert: true,
      contentType: file.type,
    });

    if (error) {
      // Se o erro não for por arquivo existente, loga e retorna null
      if (!error.message.toLowerCase().includes("duplicate")) {
        console.error("Erro ao fazer upload:", error);
        return null;
      }
    }

    const { data: pub } = supabase.storage.from("posts").getPublicUrl(path);
    return pub?.publicUrl ?? null;
  };

  return { upload };
}
