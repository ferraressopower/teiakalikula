-- Remove the restrictive policy that was preventing public access to achievements
DROP POLICY "Users can view their own achievements" ON public.user_achievements;