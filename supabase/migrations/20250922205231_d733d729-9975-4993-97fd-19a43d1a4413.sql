-- Add has_active_chat column to herb_trades table
ALTER TABLE public.herb_trades
ADD COLUMN IF NOT EXISTS has_active_chat boolean NOT NULL DEFAULT false;

-- Create function to update the flag based on trade_chats state
CREATE OR REPLACE FUNCTION public.update_trade_has_active_chat()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_trade_id uuid;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_trade_id := NEW.trade_id;
  ELSIF TG_OP = 'UPDATE' THEN
    v_trade_id := COALESCE(NEW.trade_id, OLD.trade_id);
  ELSIF TG_OP = 'DELETE' THEN
    v_trade_id := OLD.trade_id;
  END IF;

  -- Recompute flag: true if any active chat exists for the trade
  UPDATE public.herb_trades ht
     SET has_active_chat = EXISTS (
       SELECT 1 FROM public.trade_chats tc
       WHERE tc.trade_id = v_trade_id AND tc.is_active = true
     ),
         updated_at = now()
   WHERE ht.id = v_trade_id;

  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Create triggers on trade_chats for insert / update / delete
DROP TRIGGER IF EXISTS trg_update_trade_has_active_chat_ins ON public.trade_chats;
DROP TRIGGER IF EXISTS trg_update_trade_has_active_chat_upd ON public.trade_chats;
DROP TRIGGER IF EXISTS trg_update_trade_has_active_chat_del ON public.trade_chats;

CREATE TRIGGER trg_update_trade_has_active_chat_ins
AFTER INSERT ON public.trade_chats
FOR EACH ROW EXECUTE FUNCTION public.update_trade_has_active_chat();

CREATE TRIGGER trg_update_trade_has_active_chat_upd
AFTER UPDATE ON public.trade_chats
FOR EACH ROW EXECUTE FUNCTION public.update_trade_has_active_chat();

CREATE TRIGGER trg_update_trade_has_active_chat_del
AFTER DELETE ON public.trade_chats
FOR EACH ROW EXECUTE FUNCTION public.update_trade_has_active_chat();

-- Backfill has_active_chat for existing rows
UPDATE public.herb_trades ht
SET has_active_chat = EXISTS (
  SELECT 1 FROM public.trade_chats tc
  WHERE tc.trade_id = ht.id AND tc.is_active = true
);

-- Prevent multiple active chats per trade through application logic
-- (we won't create the unique index since it previously failed due to duplicates)