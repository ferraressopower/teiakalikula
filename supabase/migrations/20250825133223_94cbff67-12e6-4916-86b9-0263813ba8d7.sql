-- Add pinned_at column to posts for ordering pinned posts by pin time
ALTER TABLE public.posts
ADD COLUMN IF NOT EXISTS pinned_at TIMESTAMPTZ;

-- Allow admins to update any post (needed for pin/unpin)
CREATE POLICY IF NOT EXISTS "Admins can update any post (pin/unpin)"
ON public.posts
FOR UPDATE
USING ((SELECT role FROM public.profiles WHERE profiles.user_id = auth.uid()) = 'admin'::user_role);
