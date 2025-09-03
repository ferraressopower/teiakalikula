-- Create group_files table for file management
CREATE TABLE public.group_files (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  file_type TEXT NOT NULL,
  uploaded_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.group_files ENABLE ROW LEVEL SECURITY;

-- Create policies for group files
CREATE POLICY "Group files are viewable by group members" 
ON public.group_files 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.group_members 
    WHERE group_id = group_files.group_id 
    AND user_id = auth.uid()
  )
);

CREATE POLICY "Only admins can upload group files" 
ON public.group_files 
FOR INSERT 
WITH CHECK (
  auth.uid() = uploaded_by AND
  (
    SELECT role FROM public.profiles WHERE user_id = auth.uid()
  ) = 'admin'::user_role
);

CREATE POLICY "Only admins can delete group files" 
ON public.group_files 
FOR DELETE 
USING (
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'::user_role
);

-- Create trigger for updated_at
CREATE TRIGGER update_group_files_updated_at
  BEFORE UPDATE ON public.group_files
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for group files if it doesn't exist
INSERT INTO storage.buckets (id, name, public) 
VALUES ('group_files', 'group_files', false)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for group files
CREATE POLICY "Group members can view group files" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'group_files' AND
  EXISTS (
    SELECT 1 FROM public.group_members gm
    JOIN public.group_files gf ON gf.group_id = gm.group_id
    WHERE gm.user_id = auth.uid()
    AND gf.file_url LIKE '%' || name || '%'
  )
);

CREATE POLICY "Only admins can upload group files to storage" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'group_files' AND
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'::user_role
);

CREATE POLICY "Only admins can delete group files from storage" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'group_files' AND
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'::user_role
);