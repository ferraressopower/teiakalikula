-- Create platform_settings table for global feature toggles
CREATE TABLE public.platform_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value jsonb NOT NULL DEFAULT '{}',
  description text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id)
);

-- Insert initial configuration for Herb Trade Map (enabled by default)
INSERT INTO public.platform_settings (key, value, description) 
VALUES (
  'feature_herb_trade_map', 
  '{"enabled": true}', 
  'Ativar/desativar o Mapa de Trocas de Ervas'
);

-- Enable Row Level Security
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can read platform settings
CREATE POLICY "Anyone can read platform settings"
  ON public.platform_settings 
  FOR SELECT 
  USING (true);

-- Only admins can update platform settings
CREATE POLICY "Only admins can update platform settings"
  ON public.platform_settings 
  FOR UPDATE 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.user_id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Only admins can insert platform settings
CREATE POLICY "Only admins can insert platform settings"
  ON public.platform_settings 
  FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.user_id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_platform_settings_updated_at
  BEFORE UPDATE ON public.platform_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();