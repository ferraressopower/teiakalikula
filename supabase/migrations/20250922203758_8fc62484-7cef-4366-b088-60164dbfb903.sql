-- Drop the existing function first
DROP FUNCTION IF EXISTS public.complete_trade(uuid);

-- Recreate the function with proper return type and XP awarding
CREATE OR REPLACE FUNCTION public.complete_trade(p_chat_id uuid)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_trade_id uuid;
  v_initiator uuid;
  v_recipient uuid;
  updated_chats INT;
BEGIN
  -- Get chat info
  SELECT trade_id, initiator_id, recipient_id
    INTO v_trade_id, v_initiator, v_recipient
  FROM trade_chats
  WHERE id = p_chat_id;

  IF v_trade_id IS NULL THEN
    RETURN 'chat_not_found';
  END IF;

  -- Atomically deactivate chat if it was active
  UPDATE trade_chats
     SET is_active = false,
         updated_at = now()
   WHERE id = p_chat_id
     AND is_active = true;
  GET DIAGNOSTICS updated_chats = ROW_COUNT;

  -- Also deactivate the trade if it was active
  UPDATE herb_trades
     SET is_active = false,
         updated_at = now()
   WHERE id = v_trade_id
     AND is_active = true;

  -- Only award XP on the first successful completion (avoid duplicates)
  IF updated_chats = 1 THEN
    INSERT INTO quiz_xp_bonuses (user_id, bonus_xp, quiz_id, score, difficulty, created_at)
    VALUES 
      (v_initiator, 5, gen_random_uuid(), 100, 'troca', now()),
      (v_recipient, 5, gen_random_uuid(), 100, 'troca', now());
    RETURN 'completed_awarded';
  ELSE
    RETURN 'already_completed';
  END IF;
END;
$$;