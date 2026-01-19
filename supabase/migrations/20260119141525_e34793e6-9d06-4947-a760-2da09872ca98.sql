-- Create table for member area banners
CREATE TABLE public.member_banners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  image_url TEXT NOT NULL,
  link_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for courses
CREATE TABLE public.courses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  cover_image TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.member_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

-- RLS Policies for member_banners (public read, admin write)
CREATE POLICY "Anyone can view active banners" 
ON public.member_banners 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admins can manage banners" 
ON public.member_banners 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = 'admin'
  )
);

-- RLS Policies for courses (public read, admin write)
CREATE POLICY "Anyone can view active courses" 
ON public.courses 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admins can manage courses" 
ON public.courses 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = 'admin'
  )
);

-- Create triggers for updated_at
CREATE TRIGGER update_member_banners_updated_at
BEFORE UPDATE ON public.member_banners
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_courses_updated_at
BEFORE UPDATE ON public.courses
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample banners
INSERT INTO public.member_banners (title, image_url, link_url, display_order) VALUES
('Bem-vindo à Área de Membros', 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=1200&h=400&fit=crop', '/learning', 1),
('Novos Cursos Disponíveis', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&h=400&fit=crop', '/learning', 2),
('Comunidade Ativa', 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200&h=400&fit=crop', '/groups', 3);

-- Insert sample courses
INSERT INTO public.courses (title, description, cover_image, display_order) VALUES
('Introdução às Ervas Medicinais', 'Aprenda os fundamentos do uso de ervas medicinais', 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=400&h=300&fit=crop', 1),
('Cultivo de Plantas', 'Técnicas de cultivo para iniciantes', 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=300&fit=crop', 2),
('Receitas Naturais', 'Preparações e receitas com ervas', 'https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=400&h=300&fit=crop', 3),
('Identificação de Plantas', 'Como identificar plantas na natureza', 'https://images.unsplash.com/photo-1502331538918-50f0941a1c2f?w=400&h=300&fit=crop', 4);