-- Update herb validation trigger to award points when discovery reaches 10 validations
CREATE OR REPLACE FUNCTION public.check_discovery_validation_reward()
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
DECLARE
  discovery_owner UUID;
  current_score INTEGER;
BEGIN
  -- Get the discovery owner and current validation score
  SELECT user_id, validation_score INTO discovery_owner, current_score
  FROM public.herb_discoveries 
  WHERE id = NEW.discovery_id;
  
  -- If discovery just reached 10 positive validations, award 3 points to owner
  IF current_score = 10 THEN
    INSERT INTO public.quiz_xp_bonuses (user_id, bonus_xp, quiz_id, score, difficulty)
    VALUES (discovery_owner, 3, gen_random_uuid(), 100, 'descoberta')
    ON CONFLICT DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for validation rewards
DROP TRIGGER IF EXISTS herb_validation_reward_trigger ON public.herb_validations;
CREATE TRIGGER herb_validation_reward_trigger
  AFTER INSERT ON public.herb_validations
  FOR EACH ROW
  EXECUTE FUNCTION public.check_discovery_validation_reward();