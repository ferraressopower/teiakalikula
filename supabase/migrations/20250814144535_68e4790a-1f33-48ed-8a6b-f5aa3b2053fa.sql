-- Create enum for roles if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE public.user_role AS ENUM ('admin', 'user');
    END IF;
END$$;

-- Drop the existing role column if it exists
ALTER TABLE public.profiles DROP COLUMN IF EXISTS role;

-- Add role column with proper enum type and default
ALTER TABLE public.profiles ADD COLUMN role public.user_role DEFAULT 'user'::public.user_role;

-- Set admin role for the default admin user
UPDATE public.profiles 
SET role = 'admin'::public.user_role 
WHERE user_id = (
  SELECT id FROM auth.users WHERE email = 'powermembros@gmail.com'
);

-- Update RLS policies for groups table
DROP POLICY IF EXISTS "Users can create groups" ON public.groups;
DROP POLICY IF EXISTS "Only admins can create groups" ON public.groups;
CREATE POLICY "Only admins can create groups" 
ON public.groups 
FOR INSERT 
WITH CHECK (
  auth.uid() = created_by AND 
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'::public.user_role
);

DROP POLICY IF EXISTS "Users can update their own groups" ON public.groups;
DROP POLICY IF EXISTS "Only admins can update groups" ON public.groups;
CREATE POLICY "Only admins can update groups" 
ON public.groups 
FOR UPDATE 
USING (
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'::public.user_role
);

DROP POLICY IF EXISTS "Only admins can delete groups" ON public.groups;
CREATE POLICY "Only admins can delete groups" 
ON public.groups 
FOR DELETE 
USING (
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'::public.user_role
);

-- Create security definer function to check user role
CREATE OR REPLACE FUNCTION public.get_user_role(user_uuid uuid)
RETURNS public.user_role
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM public.profiles WHERE user_id = user_uuid;
$$;