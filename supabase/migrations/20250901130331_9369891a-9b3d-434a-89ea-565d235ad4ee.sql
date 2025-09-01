
-- Adicionar campos de bio e imagem de capa na tabela profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS bio text,
ADD COLUMN IF NOT EXISTS cover_image text;

-- Adicionar constraint para limitar o tamanho da bio a 150 caracteres
ALTER TABLE public.profiles 
ADD CONSTRAINT bio_length_check CHECK (length(bio) <= 150);
