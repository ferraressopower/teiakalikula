-- Ensure pinned_at column exists for pin timestamp
ALTER TABLE public.posts
ADD COLUMN IF NOT EXISTS pinned_at TIMESTAMPTZ;

-- Create admin update policy if it does not exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'posts' 
      AND policyname = 'Admins can update any post (pin/unpin)'
  ) THEN
    CREATE POLICY "Admins can update any post (pin/unpin)"
    ON public.posts
    FOR UPDATE
    USING ((SELECT role FROM public.profiles WHERE profiles.user_id = auth.uid()) = 'admin'::user_role);
  END IF;
END $$;