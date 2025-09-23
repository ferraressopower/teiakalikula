-- Ensure RPC function is callable by clients
GRANT EXECUTE ON FUNCTION public.confirm_trade(uuid) TO anon, authenticated;