-- Add quiz XP bonus tracking table
CREATE TABLE IF NOT EXISTS public.quiz_xp_bonuses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quiz_id UUID NOT NULL,
  bonus_xp INTEGER NOT NULL,
  difficulty TEXT NOT NULL,
  score INTEGER NOT NULL,
  awarded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.quiz_xp_bonuses ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own quiz XP bonuses" 
ON public.quiz_xp_bonuses 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can insert quiz XP bonuses" 
ON public.quiz_xp_bonuses 
FOR INSERT 
WITH CHECK (true);

-- Create function to award quiz XP bonuses
CREATE OR REPLACE FUNCTION public.award_quiz_xp_bonus(
  p_user_id UUID,
  p_quiz_id UUID,
  p_score INTEGER,
  p_difficulty TEXT
) RETURNS INTEGER AS $$
DECLARE
  bonus_xp INTEGER := 0;
BEGIN
  -- Only award bonus for 100% score
  IF p_score = 100 THEN
    -- Calculate bonus based on difficulty
    CASE p_difficulty
      WHEN 'fácil' THEN bonus_xp := 10;
      WHEN 'médio' THEN bonus_xp := 20;
      WHEN 'difícil' THEN bonus_xp := 30;
      ELSE bonus_xp := 0;
    END CASE;
    
    -- Award the bonus (prevent duplicates)
    INSERT INTO public.quiz_xp_bonuses (user_id, quiz_id, bonus_xp, difficulty, score)
    VALUES (p_user_id, p_quiz_id, bonus_xp, p_difficulty, p_score)
    ON CONFLICT DO NOTHING;
  END IF;
  
  RETURN bonus_xp;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update quiz completion trigger to award XP bonus
CREATE OR REPLACE FUNCTION public.update_quiz_stats()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  bonus_xp INTEGER;
BEGIN
  -- Update user stats for quiz completion
  INSERT INTO public.user_stats (user_id, quizzes_completed, hard_quizzes_completed)
  VALUES (
    NEW.user_id, 
    1,
    CASE WHEN NEW.difficulty = 'difícil' THEN 1 ELSE 0 END
  )
  ON CONFLICT (user_id) 
  DO UPDATE SET 
    quizzes_completed = user_stats.quizzes_completed + 1,
    hard_quizzes_completed = CASE 
      WHEN NEW.difficulty = 'difícil' 
      THEN user_stats.hard_quizzes_completed + 1 
      ELSE user_stats.hard_quizzes_completed 
    END,
    updated_at = now();
    
  -- Award XP bonus for perfect scores
  bonus_xp := public.award_quiz_xp_bonus(NEW.user_id, NEW.quiz_id, NEW.score, NEW.difficulty);
    
  RETURN NEW;
END;
$function$;