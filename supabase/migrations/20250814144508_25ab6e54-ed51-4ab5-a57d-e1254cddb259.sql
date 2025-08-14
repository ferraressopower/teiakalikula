-- Add role column to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role text DEFAULT 'user';

-- Create enum for roles
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE public.user_role AS ENUM ('admin', 'user');
    END IF;
END$$;

-- Update role column to use enum
ALTER TABLE public.profiles ALTER COLUMN role TYPE user_role USING role::user_role;
ALTER TABLE public.profiles ALTER COLUMN role SET DEFAULT 'user'::user_role;

-- Update RLS policies for groups table
DROP POLICY IF EXISTS "Users can create groups" ON public.groups;
CREATE POLICY "Only admins can create groups" 
ON public.groups 
FOR INSERT 
WITH CHECK (
  auth.uid() = created_by AND 
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'
);

DROP POLICY IF EXISTS "Users can update their own groups" ON public.groups;
CREATE POLICY "Only admins can update groups" 
ON public.groups 
FOR UPDATE 
USING (
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'
);

CREATE POLICY "Only admins can delete groups" 
ON public.groups 
FOR DELETE 
USING (
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'
);

-- Set default admin user (using email from useUserPermissions.ts)
UPDATE public.profiles 
SET role = 'admin'::user_role 
WHERE user_id = (
  SELECT id FROM auth.users WHERE email = 'powermembros@gmail.com'
);

-- Create security definer function to check user role
CREATE OR REPLACE FUNCTION public.get_user_role(user_uuid uuid)
RETURNS user_role
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM public.profiles WHERE user_id = user_uuid;
$$;