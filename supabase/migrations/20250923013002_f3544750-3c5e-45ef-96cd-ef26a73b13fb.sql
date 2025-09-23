-- Fix trade confirmations completion workflow to avoid calling trigger functions directly
-- 1) Replace helper with a normal function and 2) Update trigger function to call it
-- 3) Ensure the AFTER INSERT trigger exists and unique index is present

-- Create helper function (normal function) to increment successful trades for both users
CREATE OR REPLACE FUNCTION public.increment_successful_trades(p_chat_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_initiator uuid;
  v_recipient uuid;
BEGIN
  -- Get users from the chat
  SELECT initiator_id, recipient_id
  INTO v_initiator, v_recipient
  FROM public.trade_chats
  WHERE id = p_chat_id;

  IF v_initiator IS NULL THEN
    RETURN; -- Chat not found; nothing to do
  END IF;

  -- Update successful trades count for both users
  UPDATE public.profiles
  SET successful_trades_count = successful_trades_count + 1,
      updated_at = now()
  WHERE user_id IN (v_initiator, v_recipient);
END;
$function$;

-- Update the trigger function to call the normal helper (not a trigger function)
CREATE OR REPLACE FUNCTION public.check_trade_completion()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  confirmation_count integer;
BEGIN
  -- Count confirmations for this chat
  SELECT COUNT(*) INTO confirmation_count
  FROM public.trade_confirmations
  WHERE chat_id = NEW.chat_id;

  -- If both users confirmed, increment successful trades counters
  IF confirmation_count = 2 THEN
    PERFORM public.increment_successful_trades(NEW.chat_id);
  END IF;

  RETURN NEW;
END;
$function$;

-- Ensure unique (chat_id, user_id) to prevent duplicate confirmations per user
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE schemaname = 'public' AND indexname = 'uniq_trade_confirmations_chat_user'
  ) THEN
    CREATE UNIQUE INDEX uniq_trade_confirmations_chat_user
    ON public.trade_confirmations (chat_id, user_id);
  END IF;
END $$;

-- Ensure AFTER INSERT trigger exists on trade_confirmations to run check_trade_completion
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM pg_trigger 
    WHERE tgname = 'trigger_check_trade_completion'
  ) THEN
    CREATE TRIGGER trigger_check_trade_completion
      AFTER INSERT ON public.trade_confirmations
      FOR EACH ROW
      EXECUTE FUNCTION public.check_trade_completion();
  END IF;
END $$;