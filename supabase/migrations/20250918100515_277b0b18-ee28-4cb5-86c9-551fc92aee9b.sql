-- Criar tabelas para o sistema de trocas de ervas

-- Tabela para cadastro de trocas
CREATE TABLE public.herb_trades (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  has_herb TEXT NOT NULL,
  wants_herb TEXT NOT NULL,
  location TEXT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela para chats de troca
CREATE TABLE public.trade_chats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  trade_id UUID NOT NULL REFERENCES public.herb_trades(id) ON DELETE CASCADE,
  initiator_id UUID NOT NULL,
  recipient_id UUID NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela para mensagens do chat de troca
CREATE TABLE public.trade_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  chat_id UUID NOT NULL REFERENCES public.trade_chats(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  content TEXT NOT NULL,
  message_type TEXT NOT NULL DEFAULT 'text',
  file_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela para confirmações de troca
CREATE TABLE public.trade_confirmations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  chat_id UUID NOT NULL REFERENCES public.trade_chats(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  confirmed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.herb_trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trade_chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trade_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trade_confirmations ENABLE ROW LEVEL SECURITY;

-- Políticas para herb_trades
CREATE POLICY "Trades are viewable by everyone"
ON public.herb_trades FOR SELECT
USING (true);

CREATE POLICY "Users can create their own trades"
ON public.herb_trades FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own trades"
ON public.herb_trades FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own trades"
ON public.herb_trades FOR DELETE
USING (auth.uid() = user_id);

-- Políticas para trade_chats
CREATE POLICY "Users can view chats they participate in"
ON public.trade_chats FOR SELECT
USING (auth.uid() = initiator_id OR auth.uid() = recipient_id);

CREATE POLICY "Users can create trade chats"
ON public.trade_chats FOR INSERT
WITH CHECK (auth.uid() = initiator_id);

CREATE POLICY "Users can update chats they participate in"
ON public.trade_chats FOR UPDATE
USING (auth.uid() = initiator_id OR auth.uid() = recipient_id);

-- Políticas para trade_messages
CREATE POLICY "Users can view messages from their chats"
ON public.trade_messages FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.trade_chats 
  WHERE trade_chats.id = trade_messages.chat_id 
  AND (trade_chats.initiator_id = auth.uid() OR trade_chats.recipient_id = auth.uid())
));

CREATE POLICY "Users can send messages to their chats"
ON public.trade_messages FOR INSERT
WITH CHECK (
  auth.uid() = sender_id AND
  EXISTS (
    SELECT 1 FROM public.trade_chats 
    WHERE trade_chats.id = trade_messages.chat_id 
    AND (trade_chats.initiator_id = auth.uid() OR trade_chats.recipient_id = auth.uid())
  )
);

-- Políticas para trade_confirmations
CREATE POLICY "Users can view confirmations from their chats"
ON public.trade_confirmations FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.trade_chats 
  WHERE trade_chats.id = trade_confirmations.chat_id 
  AND (trade_chats.initiator_id = auth.uid() OR trade_chats.recipient_id = auth.uid())
));

CREATE POLICY "Users can confirm their own trades"
ON public.trade_confirmations FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  EXISTS (
    SELECT 1 FROM public.trade_chats 
    WHERE trade_chats.id = trade_confirmations.chat_id 
    AND (trade_chats.initiator_id = auth.uid() OR trade_chats.recipient_id = auth.uid())
  )
);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_herb_trades_updated_at
  BEFORE UPDATE ON public.herb_trades
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_trade_chats_updated_at
  BEFORE UPDATE ON public.trade_chats
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Função para completar troca e dar pontos
CREATE OR REPLACE FUNCTION public.complete_trade(p_chat_id UUID)
RETURNS BOOLEAN AS $$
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
  
  -- Se pelo menos uma confirmação existir, completar troca
  IF confirmation_count >= 1 THEN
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
$$ LANGUAGE plpgsql SECURITY DEFINER;