-- Update complete_trade function to require confirmations from both users
CREATE OR REPLACE FUNCTION public.complete_trade(p_chat_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  chat_record RECORD;
  confirmation_count INTEGER;
BEGIN
  -- Verificar se o chat existe e pegar informações
  SELECT * INTO chat_record 
  FROM public.trade_chats 
  WHERE id = p_chat_id AND is_active = true;
  
  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;
  
  -- Contar confirmações
  SELECT COUNT(*) INTO confirmation_count
  FROM public.trade_confirmations
  WHERE chat_id = p_chat_id;
  
  -- Se ambos confirmaram (2 confirmações), completar troca
  IF confirmation_count >= 2 THEN
    -- Marcar chat como inativo
    UPDATE public.trade_chats
    SET is_active = false, updated_at = now()
    WHERE id = p_chat_id;
    
    -- Dar pontos para ambos os usuários
    UPDATE public.profiles
    SET gamification_points = gamification_points + 5
    WHERE user_id IN (chat_record.initiator_id, chat_record.recipient_id);
    
    -- Marcar troca como inativa
    UPDATE public.herb_trades
    SET is_active = false, updated_at = now()
    WHERE id = chat_record.trade_id;
    
    RETURN TRUE;
  END IF;
  
  RETURN FALSE;
END;
$$;