-- Revert trade_confirmations INSERT policy to previous working version (remove is_active requirement)
DROP POLICY IF EXISTS "Users can confirm their own trades" ON public.trade_confirmations;

CREATE POLICY "Users can confirm their own trades"
ON public.trade_confirmations
FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND 
  EXISTS (
    SELECT 1 FROM public.trade_chats tc
    WHERE tc.id = trade_confirmations.chat_id
      AND (tc.initiator_id = auth.uid() OR tc.recipient_id = auth.uid())
  )
);

-- Optional hardening: prevent duplicate confirmations by the same user per chat
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'uniq_trade_confirmations_chat_user'
  ) THEN
    CREATE UNIQUE INDEX uniq_trade_confirmations_chat_user
    ON public.trade_confirmations (chat_id, user_id);
  END IF;
END $$;