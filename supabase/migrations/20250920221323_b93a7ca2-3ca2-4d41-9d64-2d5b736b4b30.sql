-- Create function to cleanup expired trades and chats
CREATE OR REPLACE FUNCTION cleanup_expired_trades()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Mark expired trades as inactive (older than 7 days)
  UPDATE public.herb_trades
  SET is_active = false, updated_at = now()
  WHERE is_active = true
    AND created_at < (now() - interval '7 days');

  -- Mark expired chats as inactive (older than 7 days)
  UPDATE public.trade_chats
  SET is_active = false, updated_at = now()
  WHERE is_active = true
    AND created_at < (now() - interval '7 days');

  -- Delete expired messages (from chats older than 7 days)
  DELETE FROM public.trade_messages
  WHERE chat_id IN (
    SELECT id FROM public.trade_chats
    WHERE created_at < (now() - interval '7 days')
  );

  -- Delete expired confirmations (from chats older than 7 days)
  DELETE FROM public.trade_confirmations
  WHERE chat_id IN (
    SELECT id FROM public.trade_chats
    WHERE created_at < (now() - interval '7 days')
  );
END;
$$;

-- Create a function to automatically run cleanup (can be called by cron or manually)
CREATE OR REPLACE FUNCTION schedule_cleanup()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT cleanup_expired_trades();
$$;