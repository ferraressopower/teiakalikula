-- Fix the security warning by setting search_path for the function
CREATE OR REPLACE FUNCTION public.create_activity(
  p_user_id UUID,
  p_activity_type TEXT,
  p_action_text TEXT,
  p_target_text TEXT DEFAULT NULL,
  p_target_id UUID DEFAULT NULL,
  p_target_type TEXT DEFAULT NULL
) RETURNS UUID 
LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path = ''
AS $$
DECLARE
  activity_id UUID;
BEGIN
  INSERT INTO public.activities (
    user_id,
    activity_type,
    action_text,
    target_text,
    target_id,
    target_type
  ) VALUES (
    p_user_id,
    p_activity_type,
    p_action_text,
    p_target_text,
    p_target_id,
    p_target_type
  ) RETURNING id INTO activity_id;
  
  RETURN activity_id;
END;
$$;