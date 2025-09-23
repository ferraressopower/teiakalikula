-- Create a secure function to handle trade confirmation atomically
CREATE OR REPLACE FUNCTION public.confirm_trade(p_chat_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_participant boolean;
  v_already int;
  v_count int;
  v_result text;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  -- Ensure caller is a participant of the chat
  SELECT EXISTS (
    SELECT 1 FROM public.trade_chats tc
    WHERE tc.id = p_chat_id
      AND (tc.initiator_id = v_user OR tc.recipient_id = v_user)
  ) INTO v_participant;

  IF NOT v_participant THEN
    RAISE EXCEPTION 'not_participant';
  END IF;

  -- Prevent duplicate confirmations
  SELECT COUNT(*) INTO v_already
  FROM public.trade_confirmations
  WHERE chat_id = p_chat_id AND user_id = v_user;

  IF v_already > 0 THEN
    RETURN 'already_confirmed';
  END IF;

  -- Register confirmation (bypasses RLS via SECURITY DEFINER)
  INSERT INTO public.trade_confirmations (chat_id, user_id)
  VALUES (p_chat_id, v_user);

  -- Check if both users confirmed
  SELECT COUNT(*) INTO v_count
  FROM public.trade_confirmations
  WHERE chat_id = p_chat_id;

  IF v_count >= 2 THEN
    SELECT public.complete_trade(p_chat_id) INTO v_result;  -- returns 'completed_awarded' or 'already_completed'
    RETURN v_result;
  END IF;

  RETURN 'pending_other';
END;
$$;