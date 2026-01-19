-- Criar bucket para conteúdo da área de membros
INSERT INTO storage.buckets (id, name, public)
VALUES ('member_content', 'member_content', true)
ON CONFLICT (id) DO NOTHING;

-- RLS para permitir upload por admins autenticados
CREATE POLICY "Authenticated users can upload member content"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'member_content');

-- RLS para permitir update por admins autenticados
CREATE POLICY "Authenticated users can update member content"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'member_content');

-- RLS para permitir delete por admins autenticados
CREATE POLICY "Authenticated users can delete member content"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'member_content');

-- RLS para leitura pública
CREATE POLICY "Public can view member content"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'member_content');