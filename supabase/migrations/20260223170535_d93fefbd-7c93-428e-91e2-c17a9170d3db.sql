
-- Tabela de fila de ações agendadas
CREATE TABLE public.admin_scheduled_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  automation_id UUID REFERENCES public.admin_automations(id) ON DELETE CASCADE NOT NULL,
  action_type TEXT NOT NULL,
  action_config JSONB NOT NULL DEFAULT '{}',
  user_id UUID,
  trigger_event TEXT NOT NULL,
  payload JSONB,
  scheduled_for TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ
);

-- RLS
ALTER TABLE public.admin_scheduled_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage scheduled actions"
ON public.admin_scheduled_actions
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Índice para busca eficiente pelo cron
CREATE INDEX idx_scheduled_actions_pending ON public.admin_scheduled_actions (scheduled_for)
WHERE status = 'pending';
