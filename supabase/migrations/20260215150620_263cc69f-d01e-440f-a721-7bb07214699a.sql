
-- Create convites table
CREATE TABLE public.convites (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  username_snapshot text NOT NULL,
  codigo_curto text NOT NULL,
  slug text NOT NULL,
  mensagem_personalizada text,
  total_cliques integer NOT NULL DEFAULT 0,
  total_cadastros integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Unique index on slug
CREATE UNIQUE INDEX idx_convites_slug ON public.convites (slug);

-- Unique index on user_id (one invite per user)
CREATE UNIQUE INDEX idx_convites_user_id ON public.convites (user_id);

-- Enable RLS
ALTER TABLE public.convites ENABLE ROW LEVEL SECURITY;

-- Users can view their own invites
CREATE POLICY "Users can view their own invites"
ON public.convites
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own invites
CREATE POLICY "Users can insert their own invites"
ON public.convites
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own invites
CREATE POLICY "Users can update their own invites"
ON public.convites
FOR UPDATE
USING (auth.uid() = user_id);

-- Public read by slug (for invite tracking - anyone can read by slug)
CREATE POLICY "Anyone can read invites by slug"
ON public.convites
FOR SELECT
USING (true);

-- Create function to increment clicks (security definer to bypass RLS)
CREATE OR REPLACE FUNCTION public.increment_invite_clicks(p_slug text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  UPDATE public.convites
  SET total_cliques = total_cliques + 1
  WHERE slug = p_slug
  RETURNING user_id INTO v_user_id;
  
  RETURN v_user_id;
END;
$$;

-- Create function to increment signups
CREATE OR REPLACE FUNCTION public.increment_invite_signups(p_slug text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.convites
  SET total_cadastros = total_cadastros + 1
  WHERE slug = p_slug;
END;
$$;

-- Add invited_by column to profiles (nullable, stores the inviter's user_id)
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS invited_by uuid;
