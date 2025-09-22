-- First, check the problematic trade to understand the situation
SELECT tc.trade_id, tc.id, tc.initiator_id, tc.recipient_id, tc.is_active, tc.created_at
FROM public.trade_chats tc
WHERE tc.trade_id = '374b5bdf-3a43-4e7e-8261-d18359350b12'
  AND tc.is_active = true
ORDER BY tc.created_at;