-- Ensure realtime works for confirmations as well
ALTER TABLE public.trade_confirmations REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.trade_confirmations;