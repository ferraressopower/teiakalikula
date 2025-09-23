-- Add successful_trades_count to profiles table
ALTER TABLE public.profiles 
ADD COLUMN successful_trades_count integer DEFAULT 0;

-- Create function to update successful trades count
CREATE OR REPLACE FUNCTION public.update_successful_trades_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_initiator uuid;
  v_recipient uuid;
BEGIN
  -- Get the users involved in the completed trade
  SELECT tc.initiator_id, tc.recipient_id
  INTO v_initiator, v_recipient
  FROM trade_chats tc
  WHERE tc.id = NEW.chat_id;

  -- Update successful trades count for both users
  UPDATE public.profiles
  SET successful_trades_count = successful_trades_count + 1,
      updated_at = now()
  WHERE user_id IN (v_initiator, v_recipient);

  RETURN NEW;
END;
$$;

-- Create trigger to update successful trades count when both users confirm
CREATE OR REPLACE FUNCTION public.check_trade_completion()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  confirmation_count integer;
BEGIN
  -- Count confirmations for this chat
  SELECT COUNT(*)
  INTO confirmation_count
  FROM trade_confirmations
  WHERE chat_id = NEW.chat_id;

  -- If both users have confirmed (count = 2), update successful trades count
  IF confirmation_count = 2 THEN
    PERFORM update_successful_trades_count();
  END IF;

  RETURN NEW;
END;
$$;

-- Create trigger on trade_confirmations
CREATE TRIGGER trigger_check_trade_completion
  AFTER INSERT ON public.trade_confirmations
  FOR EACH ROW
  EXECUTE FUNCTION check_trade_completion();