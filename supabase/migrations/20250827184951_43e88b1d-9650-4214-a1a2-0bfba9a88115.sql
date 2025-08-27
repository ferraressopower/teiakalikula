-- Update the quiz XP bonus function to give 1/2/3 points based on difficulty
-- This changes the scoring from 10/20/30 to 1/2/3 as requested

CREATE OR REPLACE FUNCTION public.award_quiz_xp_bonus(p_user_id uuid, p_quiz_id uuid, p_score integer, p_difficulty text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  bonus_xp INTEGER := 0;
BEGIN
  -- Only award bonus for 100% score
  IF p_score = 100 THEN
    -- Calculate bonus based on difficulty (new scoring: 1/2/3)
    CASE p_difficulty
      WHEN 'fácil' THEN bonus_xp := 1;
      WHEN 'médio' THEN bonus_xp := 2;
      WHEN 'difícil' THEN bonus_xp := 3;
      ELSE bonus_xp := 0;
    END CASE;
    
    -- Award the bonus (prevent duplicates)
    INSERT INTO public.quiz_xp_bonuses (user_id, quiz_id, bonus_xp, difficulty, score)
    VALUES (p_user_id, p_quiz_id, bonus_xp, p_difficulty, p_score)
    ON CONFLICT DO NOTHING;
  END IF;
  
  RETURN bonus_xp;
END;
$function$