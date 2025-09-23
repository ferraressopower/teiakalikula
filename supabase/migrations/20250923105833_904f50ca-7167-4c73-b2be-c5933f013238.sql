-- Adicionar funcionalidades do Mapa Vivo ao sistema existente
-- Mantém toda a estrutura de trades de ervas intacta

-- Tabela para descobertas de ervas (Mapa Vivo)
CREATE TABLE public.herb_discoveries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name_popular TEXT NOT NULL,
  name_scientific TEXT,
  description TEXT NOT NULL,
  location TEXT NOT NULL,
  latitude NUMERIC,
  longitude NUMERIC,
  photos TEXT[] DEFAULT '{}',
  tags TEXT[] DEFAULT '{}',
  uses TEXT,
  part_used TEXT,
  validation_score INTEGER DEFAULT 0,
  is_validated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela para validações das descobertas
CREATE TABLE public.herb_validations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  discovery_id UUID NOT NULL REFERENCES public.herb_discoveries(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  is_positive BOOLEAN NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(discovery_id, user_id)
);

-- Tabela para comentários em descobertas
CREATE TABLE public.herb_discovery_comments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  discovery_id UUID NOT NULL REFERENCES public.herb_discoveries(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela para nomes regionais das ervas
CREATE TABLE public.herb_regional_names (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  discovery_id UUID NOT NULL REFERENCES public.herb_discoveries(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  regional_name TEXT NOT NULL,
  region TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela para grupos/tribos temáticas
CREATE TABLE public.herb_tribes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela para membros das tribos
CREATE TABLE public.herb_tribe_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tribe_id UUID NOT NULL REFERENCES public.herb_tribes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(tribe_id, user_id)
);

-- Tabela para conquistas específicas do Mapa Vivo
CREATE TABLE public.herb_achievements (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  points INTEGER NOT NULL DEFAULT 0,
  requirement_type TEXT NOT NULL, -- 'discoveries', 'validations', 'regional_names', etc.
  requirement_count INTEGER NOT NULL DEFAULT 1
);

-- Tabela para conquistas desbloqueadas pelos usuários
CREATE TABLE public.user_herb_achievements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  achievement_id INTEGER NOT NULL REFERENCES public.herb_achievements(id),
  unlocked_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  points_earned INTEGER NOT NULL DEFAULT 0,
  UNIQUE(user_id, achievement_id)
);

-- Inserir conquistas padrão do Mapa Vivo
INSERT INTO public.herb_achievements (name, description, icon, points, requirement_type, requirement_count) VALUES
('Primeiro Descobridor', 'Fez sua primeira descoberta de erva', '🌿', 10, 'discoveries', 1),
('Explorador Ancestral', '10 descobertas confirmadas pela comunidade', '🏆', 50, 'validated_discoveries', 10),
('Guardião da Sabedoria', '50 validações corretas de descobertas', '🧙‍♂️', 30, 'validations', 50),
('Conhecedor Regional', 'Registrou 5 nomes regionais diferentes', '🗺️', 20, 'regional_names', 5),
('Mestre das Ervas', '25 descobertas validadas pela comunidade', '👑', 100, 'validated_discoveries', 25);

-- Habilitar RLS nas novas tabelas
ALTER TABLE public.herb_discoveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.herb_validations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.herb_discovery_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.herb_regional_names ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.herb_tribes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.herb_tribe_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.herb_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_herb_achievements ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para descobertas (públicas para visualização)
CREATE POLICY "Discoveries are viewable by everyone" 
ON public.herb_discoveries FOR SELECT 
USING (true);

CREATE POLICY "Users can create their own discoveries" 
ON public.herb_discoveries FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own discoveries" 
ON public.herb_discoveries FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own discoveries" 
ON public.herb_discoveries FOR DELETE 
USING (auth.uid() = user_id);

-- Políticas para validações
CREATE POLICY "Validations are viewable by everyone" 
ON public.herb_validations FOR SELECT 
USING (true);

CREATE POLICY "Users can create validations" 
ON public.herb_validations FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Políticas para comentários
CREATE POLICY "Comments are viewable by everyone" 
ON public.herb_discovery_comments FOR SELECT 
USING (true);

CREATE POLICY "Users can create comments" 
ON public.herb_discovery_comments FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own comments" 
ON public.herb_discovery_comments FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own comments" 
ON public.herb_discovery_comments FOR DELETE 
USING (auth.uid() = user_id);

-- Políticas para nomes regionais
CREATE POLICY "Regional names are viewable by everyone" 
ON public.herb_regional_names FOR SELECT 
USING (true);

CREATE POLICY "Users can add regional names" 
ON public.herb_regional_names FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Políticas para tribos
CREATE POLICY "Tribes are viewable by everyone" 
ON public.herb_tribes FOR SELECT 
USING (true);

CREATE POLICY "Users can create tribes" 
ON public.herb_tribes FOR INSERT 
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Creators can update their tribes" 
ON public.herb_tribes FOR UPDATE 
USING (auth.uid() = created_by);

-- Políticas para membros das tribos
CREATE POLICY "Tribe members are viewable by everyone" 
ON public.herb_tribe_members FOR SELECT 
USING (true);

CREATE POLICY "Users can join tribes" 
ON public.herb_tribe_members FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave tribes" 
ON public.herb_tribe_members FOR DELETE 
USING (auth.uid() = user_id);

-- Políticas para conquistas
CREATE POLICY "Achievements are viewable by everyone" 
ON public.herb_achievements FOR SELECT 
USING (true);

CREATE POLICY "User achievements are viewable by everyone" 
ON public.user_herb_achievements FOR SELECT 
USING (true);

CREATE POLICY "Users can unlock achievements" 
ON public.user_herb_achievements FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Função para atualizar pontuação de validação
CREATE OR REPLACE FUNCTION public.update_discovery_validation_score()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.herb_discoveries 
    SET validation_score = validation_score + (CASE WHEN NEW.is_positive THEN 1 ELSE -1 END),
        is_validated = (validation_score + (CASE WHEN NEW.is_positive THEN 1 ELSE -1 END)) >= 3,
        updated_at = now()
    WHERE id = NEW.discovery_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.herb_discoveries 
    SET validation_score = validation_score - (CASE WHEN OLD.is_positive THEN 1 ELSE -1 END),
        is_validated = (validation_score - (CASE WHEN OLD.is_positive THEN 1 ELSE -1 END)) >= 3,
        updated_at = now()
    WHERE id = OLD.discovery_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para atualizar pontuação
CREATE TRIGGER trigger_update_validation_score
  AFTER INSERT OR DELETE ON public.herb_validations
  FOR EACH ROW EXECUTE FUNCTION public.update_discovery_validation_score();

-- Função para verificar e desbloquear conquistas do Mapa Vivo
CREATE OR REPLACE FUNCTION public.check_herb_achievements()
RETURNS TRIGGER AS $$
DECLARE
  discovery_count INTEGER;
  validation_count INTEGER;
  validated_discovery_count INTEGER;
  regional_name_count INTEGER;
BEGIN
  -- Contadores para o usuário atual
  IF TG_TABLE_NAME = 'herb_discoveries' AND TG_OP = 'INSERT' THEN
    -- Contar descobertas do usuário
    SELECT COUNT(*) INTO discovery_count 
    FROM public.herb_discoveries 
    WHERE user_id = NEW.user_id;
    
    -- Verificar conquista "Primeiro Descobridor"
    IF discovery_count = 1 THEN
      INSERT INTO public.user_herb_achievements (user_id, achievement_id, points_earned)
      SELECT NEW.user_id, id, points FROM public.herb_achievements 
      WHERE name = 'Primeiro Descobridor'
      ON CONFLICT (user_id, achievement_id) DO NOTHING;
    END IF;
    
    -- Contar descobertas validadas
    SELECT COUNT(*) INTO validated_discovery_count
    FROM public.herb_discoveries 
    WHERE user_id = NEW.user_id AND is_validated = true;
    
    -- Verificar "Explorador Ancestral" (10 descobertas validadas)
    IF validated_discovery_count >= 10 THEN
      INSERT INTO public.user_herb_achievements (user_id, achievement_id, points_earned)
      SELECT NEW.user_id, id, points FROM public.herb_achievements 
      WHERE name = 'Explorador Ancestral'
      ON CONFLICT (user_id, achievement_id) DO NOTHING;
    END IF;
    
    -- Verificar "Mestre das Ervas" (25 descobertas validadas)
    IF validated_discovery_count >= 25 THEN
      INSERT INTO public.user_herb_achievements (user_id, achievement_id, points_earned)
      SELECT NEW.user_id, id, points FROM public.herb_achievements 
      WHERE name = 'Mestre das Ervas'
      ON CONFLICT (user_id, achievement_id) DO NOTHING;
    END IF;
    
  ELSIF TG_TABLE_NAME = 'herb_validations' AND TG_OP = 'INSERT' THEN
    -- Contar validações do usuário
    SELECT COUNT(*) INTO validation_count 
    FROM public.herb_validations 
    WHERE user_id = NEW.user_id;
    
    -- Verificar "Guardião da Sabedoria"
    IF validation_count >= 50 THEN
      INSERT INTO public.user_herb_achievements (user_id, achievement_id, points_earned)
      SELECT NEW.user_id, id, points FROM public.herb_achievements 
      WHERE name = 'Guardião da Sabedoria'
      ON CONFLICT (user_id, achievement_id) DO NOTHING;
    END IF;
    
  ELSIF TG_TABLE_NAME = 'herb_regional_names' AND TG_OP = 'INSERT' THEN
    -- Contar nomes regionais do usuário
    SELECT COUNT(*) INTO regional_name_count 
    FROM public.herb_regional_names 
    WHERE user_id = NEW.user_id;
    
    -- Verificar "Conhecedor Regional"
    IF regional_name_count >= 5 THEN
      INSERT INTO public.user_herb_achievements (user_id, achievement_id, points_earned)
      SELECT NEW.user_id, id, points FROM public.herb_achievements 
      WHERE name = 'Conhecedor Regional'
      ON CONFLICT (user_id, achievement_id) DO NOTHING;
    END IF;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers para verificar conquistas
CREATE TRIGGER trigger_check_herb_achievements_discoveries
  AFTER INSERT ON public.herb_discoveries
  FOR EACH ROW EXECUTE FUNCTION public.check_herb_achievements();

CREATE TRIGGER trigger_check_herb_achievements_validations
  AFTER INSERT ON public.herb_validations
  FOR EACH ROW EXECUTE FUNCTION public.check_herb_achievements();

CREATE TRIGGER trigger_check_herb_achievements_regional_names
  AFTER INSERT ON public.herb_regional_names
  FOR EACH ROW EXECUTE FUNCTION public.check_herb_achievements();

-- Trigger para verificar conquistas quando descoberta é validada
CREATE TRIGGER trigger_check_herb_achievements_discovery_validated
  AFTER UPDATE ON public.herb_discoveries
  FOR EACH ROW 
  WHEN (NEW.is_validated = true AND OLD.is_validated = false)
  EXECUTE FUNCTION public.check_herb_achievements();

-- Trigger para updated_at automático
CREATE TRIGGER trigger_herb_discoveries_updated_at
  BEFORE UPDATE ON public.herb_discoveries
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trigger_herb_discovery_comments_updated_at
  BEFORE UPDATE ON public.herb_discovery_comments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trigger_herb_tribes_updated_at
  BEFORE UPDATE ON public.herb_tribes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();