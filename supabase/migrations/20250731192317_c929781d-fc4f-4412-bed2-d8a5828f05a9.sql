-- Enable realtime for posts table
ALTER TABLE public.posts REPLICA IDENTITY FULL;

-- Add the table to the supabase_realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.posts;