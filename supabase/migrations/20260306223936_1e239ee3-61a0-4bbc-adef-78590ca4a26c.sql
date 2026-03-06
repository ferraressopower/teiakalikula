-- 1. Update award_quiz_xp_bonus to give 1 point per correct answer (no 100% restriction)
CREATE OR REPLACE FUNCTION public.award_quiz_xp_bonus(
  p_user_id uuid, p_quiz_id uuid, p_score integer, p_difficulty text, p_correct_answers integer DEFAULT 0
) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER
AS $$
BEGIN
  IF p_correct_answers > 0 THEN
    INSERT INTO public.quiz_xp_bonuses (user_id, quiz_id, bonus_xp, difficulty, score)
    VALUES (p_user_id, p_quiz_id, p_correct_answers, p_difficulty, p_score)
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN p_correct_answers;
END;
$$;

-- 2. Update trigger to pass correct_answers
CREATE OR REPLACE FUNCTION public.update_quiz_stats()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  bonus_xp INTEGER;
BEGIN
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
    
  -- Award XP bonus: 1 point per correct answer
  bonus_xp := public.award_quiz_xp_bonus(NEW.user_id, NEW.quiz_id, NEW.score, NEW.difficulty, NEW.correct_answers);
    
  RETURN NEW;
END;
$function$;