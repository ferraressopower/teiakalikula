INSERT INTO public.platform_settings (key, value, description)
VALUES (
  'automation_email',
  '{"from_email": "contato@teiakalukula.com", "from_name": "Teia Kali Kula"}'::jsonb,
  'Configurações do remetente de e-mails de automação'
)
ON CONFLICT (key) DO UPDATE SET
  value = EXCLUDED.value,
  description = EXCLUDED.description,
  updated_at = now();