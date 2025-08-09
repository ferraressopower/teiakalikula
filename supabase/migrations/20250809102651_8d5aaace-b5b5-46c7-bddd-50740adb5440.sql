-- Add public visibility policies for ranking system
-- This allows the ranking to see all users' stats and quiz bonuses

-- Policy for user_stats to allow public reading for ranking
CREATE POLICY "Public stats for ranking system" 
ON public.user_stats 
FOR SELECT 
USING (true);

-- Policy for quiz_xp_bonuses to allow public reading for ranking  
CREATE POLICY "Public quiz bonuses for ranking system" 
ON public.quiz_xp_bonuses 
FOR SELECT 
USING (true);