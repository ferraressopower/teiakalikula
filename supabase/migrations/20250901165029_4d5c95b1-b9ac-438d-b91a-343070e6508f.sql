
-- 1) Tabela para armazenar o último acesso do usuário a cada grupo
CREATE TABLE IF NOT EXISTS public.group_last_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  group_id UUID NOT NULL,
  last_visited_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT group_last_visits_user_group_unique UNIQUE (user_id, group_id)
);

-- 2) Habilitar RLS
ALTER TABLE public.group_last_visits ENABLE ROW LEVEL SECURITY;

-- 3) Políticas RLS
-- Usuário pode ver apenas seus próprios registros
CREATE POLICY "Users can view their own last visits"
  ON public.group_last_visits
  FOR SELECT
  USING (auth.uid() = user_id);

-- Usuário pode inserir somente seus próprios registros
CREATE POLICY "Users can insert their own last visits"
  ON public.group_last_visits
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Usuário pode atualizar somente seus próprios registros
CREATE POLICY "Users can update their own last visits"
  ON public.group_last_visits
  FOR UPDATE
  USING (auth.uid() = user_id);

-- 4) Trigger para manter updated_at sempre atualizado
DROP TRIGGER IF EXISTS trg_group_last_visits_updated_at ON public.group_last_visits;

CREATE TRIGGER trg_group_last_visits_updated_at
BEFORE UPDATE ON public.group_last_visits
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
