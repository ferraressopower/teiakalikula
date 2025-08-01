-- Create policy to allow public viewing of user achievements for ranking purposes
CREATE POLICY "Public achievements for ranking" 
ON public.user_achievements 
FOR SELECT 
USING (true);