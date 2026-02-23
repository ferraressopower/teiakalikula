
-- Tabela principal de automações
CREATE TABLE public.admin_automations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  trigger_event text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_automations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage automations"
  ON public.admin_automations FOR ALL
  USING (has_role(auth.uid(), 'admin'::admin_app_role));

-- Trigger para updated_at
CREATE TRIGGER update_admin_automations_updated_at
  BEFORE UPDATE ON public.admin_automations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Tabela de ações das automações
CREATE TABLE public.admin_automation_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  automation_id uuid NOT NULL REFERENCES public.admin_automations(id) ON DELETE CASCADE,
  action_type text NOT NULL CHECK (action_type IN ('webhook', 'notification', 'add_to_group')),
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  execution_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_automation_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage automation actions"
  ON public.admin_automation_actions FOR ALL
  USING (has_role(auth.uid(), 'admin'::admin_app_role));

-- Tabela de logs de execução
CREATE TABLE public.admin_automation_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  automation_id uuid REFERENCES public.admin_automations(id) ON DELETE SET NULL,
  automation_name text,
  trigger_event text NOT NULL,
  action_type text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('success', 'failed', 'pending')),
  error_message text,
  payload jsonb DEFAULT '{}'::jsonb,
  user_id uuid,
  executed_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_automation_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage automation logs"
  ON public.admin_automation_logs FOR ALL
  USING (has_role(auth.uid(), 'admin'::admin_app_role));
