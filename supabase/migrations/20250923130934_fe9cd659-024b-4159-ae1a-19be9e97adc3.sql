-- Add admin delete policy for herb_discoveries
CREATE POLICY "Admins can delete any discovery" 
ON public.herb_discoveries 
FOR DELETE 
USING (
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'::user_role
);