
-- Email tracking events table
CREATE TABLE public.admin_email_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  automation_id uuid,
  action_id uuid,
  email_message_id text,
  event_type text NOT NULL,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_admin_email_events_automation ON admin_email_events(automation_id);
CREATE INDEX idx_admin_email_events_user ON admin_email_events(user_id);
CREATE INDEX idx_admin_email_events_type ON admin_email_events(event_type);
CREATE INDEX idx_admin_email_events_created ON admin_email_events(created_at);

-- Email conversions table
CREATE TABLE public.admin_email_conversions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  automation_id uuid,
  action_id uuid,
  email_id varchar,
  conversion_type varchar NOT NULL,
  conversion_value numeric DEFAULT 0,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_admin_email_conversions_automation ON admin_email_conversions(automation_id);
CREATE INDEX idx_admin_email_conversions_user ON admin_email_conversions(user_id);

-- RLS
ALTER TABLE admin_email_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_email_conversions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view email events"
  ON admin_email_events FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role can insert email events"
  ON admin_email_events FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view email conversions"
  ON admin_email_conversions FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role can insert email conversions"
  ON admin_email_conversions FOR INSERT
  WITH CHECK (true);
