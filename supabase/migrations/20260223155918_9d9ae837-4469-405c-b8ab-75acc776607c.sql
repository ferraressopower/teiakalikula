
-- ============================================
-- FASE 1: Infraestrutura Base
-- ============================================

-- 1. Enum de roles para o sistema admin
CREATE TYPE public.admin_app_role AS ENUM ('admin', 'moderator', 'user');

-- 2. Tabela user_roles (separada de profiles, conforme boas práticas de segurança)
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role admin_app_role NOT NULL DEFAULT 'user',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 3. Função has_role (SECURITY DEFINER, evita recursão RLS)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role admin_app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- RLS para user_roles: apenas admins podem gerenciar
CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert roles"
  ON public.user_roles FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete roles"
  ON public.user_roles FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Users can see their own role
CREATE POLICY "Users can view own role"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 4. admin_external_users – espelho de dados de usuários
CREATE TABLE public.admin_external_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  email text,
  display_name text,
  avatar_url text,
  subscription_plan text,
  registered_at timestamptz DEFAULT now(),
  last_seen_at timestamptz,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.admin_external_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage external users"
  ON public.admin_external_users FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_admin_ext_users_user_id ON public.admin_external_users(user_id);
CREATE INDEX idx_admin_ext_users_email ON public.admin_external_users(email);
CREATE INDEX idx_admin_ext_users_registered ON public.admin_external_users(registered_at);

-- 5. admin_events_log – log de todos os eventos recebidos
CREATE TABLE public.admin_events_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  user_id uuid,
  payload jsonb DEFAULT '{}'::jsonb,
  source text DEFAULT 'community',
  received_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.admin_events_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage events log"
  ON public.admin_events_log FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_admin_events_type ON public.admin_events_log(event_type);
CREATE INDEX idx_admin_events_received ON public.admin_events_log(received_at);
CREATE INDEX idx_admin_events_user ON public.admin_events_log(user_id);

-- 6. admin_sessions – dados de sessão
CREATE TABLE public.admin_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  last_ping_at timestamptz DEFAULT now(),
  ended_at timestamptz,
  duration_seconds integer DEFAULT 0,
  is_active boolean DEFAULT true
);
ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage sessions"
  ON public.admin_sessions FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_admin_sessions_user ON public.admin_sessions(user_id);
CREATE INDEX idx_admin_sessions_active ON public.admin_sessions(is_active);

-- 7. admin_webhook_endpoints – endpoints configurados
CREATE TABLE public.admin_webhook_endpoints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  url text NOT NULL,
  events text[] DEFAULT '{}',
  is_active boolean DEFAULT true,
  timeout_ms integer DEFAULT 5000,
  max_retries integer DEFAULT 3,
  headers jsonb DEFAULT '{}'::jsonb,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.admin_webhook_endpoints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage webhook endpoints"
  ON public.admin_webhook_endpoints FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 8. admin_webhook_logs – logs de disparos
CREATE TABLE public.admin_webhook_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint_id uuid REFERENCES public.admin_webhook_endpoints(id) ON DELETE SET NULL,
  event_type text NOT NULL,
  payload jsonb DEFAULT '{}'::jsonb,
  response_status integer,
  response_body text,
  attempt integer DEFAULT 1,
  status text DEFAULT 'pending',
  error_message text,
  sent_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.admin_webhook_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage webhook logs"
  ON public.admin_webhook_logs FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_admin_wh_logs_endpoint ON public.admin_webhook_logs(endpoint_id);
CREATE INDEX idx_admin_wh_logs_status ON public.admin_webhook_logs(status);
CREATE INDEX idx_admin_wh_logs_sent ON public.admin_webhook_logs(sent_at);

-- 9. Seed: atribuir role 'admin' aos admins existentes (baseado na coluna role da profiles)
INSERT INTO public.user_roles (user_id, role)
SELECT user_id, 'admin'::admin_app_role
FROM public.profiles
WHERE role = 'admin'
ON CONFLICT (user_id, role) DO NOTHING;
