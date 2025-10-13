-- Add category column to groups and create group_categories table with RLS and seed data

-- 1) Add category column to groups if not exists
ALTER TABLE public.groups
ADD COLUMN IF NOT EXISTS category TEXT;

-- 2) Create group_categories table
CREATE TABLE IF NOT EXISTS public.group_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3) Enable RLS
ALTER TABLE public.group_categories ENABLE ROW LEVEL SECURITY;

-- 4) Policies
DO $$ BEGIN
  -- Viewable by everyone
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'group_categories' AND policyname = 'Group categories are viewable by everyone'
  ) THEN
    CREATE POLICY "Group categories are viewable by everyone"
    ON public.group_categories FOR SELECT
    USING (true);
  END IF;
  
  -- Only admins can manage categories (insert, update, delete)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'group_categories' AND policyname = 'Only admins can manage categories (insert)'
  ) THEN
    CREATE POLICY "Only admins can manage categories (insert)"
    ON public.group_categories FOR INSERT
    WITH CHECK ((SELECT role FROM public.profiles WHERE profiles.user_id = auth.uid()) = 'admin'::user_role);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'group_categories' AND policyname = 'Only admins can manage categories (update)'
  ) THEN
    CREATE POLICY "Only admins can manage categories (update)"
    ON public.group_categories FOR UPDATE
    USING ((SELECT role FROM public.profiles WHERE profiles.user_id = auth.uid()) = 'admin'::user_role);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'group_categories' AND policyname = 'Only admins can manage categories (delete)'
  ) THEN
    CREATE POLICY "Only admins can manage categories (delete)"
    ON public.group_categories FOR DELETE
    USING ((SELECT role FROM public.profiles WHERE profiles.user_id = auth.uid()) = 'admin'::user_role);
  END IF;
END $$;

-- 5) Seed default herb-related categories if table is empty
INSERT INTO public.group_categories (name)
SELECT name FROM (VALUES
  ('Ervas e Cura'),
  ('Ancestralidade'),
  ('Rituais'),
  ('Natureza e Tradição'),
  ('Feitiços')
) AS v(name)
ON CONFLICT (name) DO NOTHING;
