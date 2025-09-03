-- Allow admins to delete any post
-- Create a policy to permit admins (profiles.role = 'admin') to DELETE from posts
CREATE POLICY IF NOT EXISTS "Admins can delete any post"
ON public.posts
FOR DELETE
USING (
  (SELECT profiles.role FROM public.profiles WHERE profiles.user_id = auth.uid()) = 'admin'::user_role
);
