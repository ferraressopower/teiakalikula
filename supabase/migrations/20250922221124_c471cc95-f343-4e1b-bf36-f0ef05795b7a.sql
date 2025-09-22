-- Enable real-time for trade_messages table
ALTER TABLE public.trade_messages REPLICA IDENTITY FULL;

-- Add table to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.trade_messages;