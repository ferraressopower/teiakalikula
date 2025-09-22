-- First, clean up duplicate chats for the problematic trade
-- Keep only the oldest chat for trade '374b5bdf-3a43-4e7e-8261-d18359350b12'
UPDATE public.trade_chats
SET is_active = false, updated_at = now()
WHERE trade_id = '374b5bdf-3a43-4e7e-8261-d18359350b12'
  AND id != (
    SELECT id 
    FROM public.trade_chats 
    WHERE trade_id = '374b5bdf-3a43-4e7e-8261-d18359350b12' 
      AND is_active = true
    ORDER BY created_at ASC 
    LIMIT 1
  );

-- Also deactivate the corresponding trade to complete the cleanup
UPDATE public.herb_trades
SET is_active = false, updated_at = now()
WHERE id = '374b5bdf-3a43-4e7e-8261-d18359350b12';

-- Clean up any other trades with multiple active chats
WITH duplicate_trades AS (
  SELECT trade_id
  FROM public.trade_chats
  WHERE is_active = true
  GROUP BY trade_id
  HAVING COUNT(*) > 1
)
UPDATE public.trade_chats
SET is_active = false, updated_at = now()
WHERE trade_id IN (SELECT trade_id FROM duplicate_trades)
  AND id NOT IN (
    SELECT DISTINCT ON (trade_id) id
    FROM public.trade_chats
    WHERE is_active = true AND trade_id IN (SELECT trade_id FROM duplicate_trades)
    ORDER BY trade_id, created_at ASC
  );