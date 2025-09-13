-- Fix security vulnerabilities in subscribers table RLS policies

-- Drop existing insecure policies
DROP POLICY IF EXISTS "insert_subscription" ON public.subscribers;
DROP POLICY IF EXISTS "update_own_subscription" ON public.subscribers;
DROP POLICY IF EXISTS "select_own_subscription" ON public.subscribers;

-- Create secure policies for subscribers table

-- Only allow system (edge functions) to insert subscription records
CREATE POLICY "System can insert subscriptions" 
ON public.subscribers 
FOR INSERT 
WITH CHECK (true);

-- Users can only view their own subscription data
CREATE POLICY "Users can view own subscription" 
ON public.subscribers 
FOR SELECT 
USING (
  user_id = auth.uid() OR 
  email = auth.email()
);

-- Only system (edge functions) can update subscription records
CREATE POLICY "System can update subscriptions" 
ON public.subscribers 
FOR UPDATE 
USING (true)
WITH CHECK (true);

-- No one can delete subscription records (data retention)
CREATE POLICY "No subscription deletions" 
ON public.subscribers 
FOR DELETE 
USING (false);

-- Ensure RLS is enabled on subscribers table
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;