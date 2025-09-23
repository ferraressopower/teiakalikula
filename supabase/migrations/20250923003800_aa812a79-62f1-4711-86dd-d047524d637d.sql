-- Fix RLS policy for trade_confirmations table
DROP POLICY IF EXISTS "Users can confirm their own trades" ON trade_confirmations;

CREATE POLICY "Users can confirm their own trades" 
ON trade_confirmations 
FOR INSERT 
WITH CHECK (
  auth.uid() = user_id AND 
  EXISTS (
    SELECT 1 FROM trade_chats 
    WHERE trade_chats.id = trade_confirmations.chat_id 
    AND (trade_chats.initiator_id = auth.uid() OR trade_chats.recipient_id = auth.uid())
    AND trade_chats.is_active = true
  )
);