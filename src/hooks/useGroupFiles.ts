import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface GroupFile {
  id: string;
  group_id: string;
  file_name: string;
  file_url: string;
  file_size: number;
  file_type: string;
  uploaded_by: string;
  created_at: string;
  updated_at: string;
}

export function useGroupFiles(groupId: string) {
  const [files, setFiles] = useState<GroupFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchFiles = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('group_files')
        .select('*')
        .eq('group_id', groupId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setFiles(data || []);
    } catch (err) {
      console.error('Error fetching group files:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch files');
    } finally {
      setLoading(false);
    }
  };

  const uploadFile = async (file: File): Promise<boolean> => {
    if (!user) {
      toast({ title: "Erro", description: "Você precisa estar logado para fazer upload de arquivos" });
      return false;
    }

    try {
      // Upload file to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${groupId}/${Date.now()}.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('group_files')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('group_files')
        .getPublicUrl(fileName);

      // Save file metadata to database
      const { error: dbError } = await supabase
        .from('group_files')
        .insert({
          group_id: groupId,
          file_name: file.name,
          file_url: urlData.publicUrl,
          file_size: file.size,
          file_type: file.type,
          uploaded_by: user.id,
        });

      if (dbError) throw dbError;

      toast({ title: "Sucesso", description: "Arquivo enviado com sucesso!" });
      await fetchFiles(); // Refresh the files list
      return true;
    } catch (err) {
      console.error('Error uploading file:', err);
      toast({ title: "Erro", description: "Falha ao enviar arquivo" });
      return false;
    }
  };

  const deleteFile = async (fileId: string): Promise<boolean> => {
    if (!user) {
      toast({ title: "Erro", description: "Você precisa estar logado para deletar arquivos" });
      return false;
    }

    try {
      // Find the file to get its URL for storage deletion
      const fileToDelete = files.find(f => f.id === fileId);
      if (!fileToDelete) throw new Error('File not found');

      // Extract file path from URL
      const urlParts = fileToDelete.file_url.split('/');
      const filePath = urlParts.slice(-2).join('/'); // group_id/filename

      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('group_files')
        .remove([filePath]);

      if (storageError) throw storageError;

      // Delete from database
      const { error: dbError } = await supabase
        .from('group_files')
        .delete()
        .eq('id', fileId);

      if (dbError) throw dbError;

      toast({ title: "Sucesso", description: "Arquivo deletado com sucesso!" });
      await fetchFiles(); // Refresh the files list
      return true;
    } catch (err) {
      console.error('Error deleting file:', err);
      toast({ title: "Erro", description: "Falha ao deletar arquivo" });
      return false;
    }
  };

  const downloadFile = async (fileUrl: string, fileName: string) => {
    try {
      const response = await fetch(fileUrl);
      const blob = await response.blob();
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast({ title: "Sucesso", description: `Download de ${fileName} iniciado` });
    } catch (err) {
      console.error('Error downloading file:', err);
      toast({ title: "Erro", description: "Falha ao baixar arquivo" });
    }
  };

  useEffect(() => {
    if (groupId) {
      fetchFiles();
    }
  }, [groupId]);

  return {
    files,
    loading,
    error,
    uploadFile,
    deleteFile,
    downloadFile,
    refetch: fetchFiles,
  };
}