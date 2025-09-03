-- Create enum for subscription plans
CREATE TYPE subscription_plan AS ENUM ('free', 'monthly', 'intermediate', 'premium');

-- Create subscriptions table
CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan subscription_plan NOT NULL DEFAULT 'free',
  status TEXT NOT NULL DEFAULT 'active',
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Create monthly quiz usage tracking
CREATE TABLE public.monthly_quiz_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  month_year TEXT NOT NULL, -- Format: YYYY-MM
  quiz_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, month_year)
);

-- Enable RLS
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_quiz_usage ENABLE ROW LEVEL SECURITY;

-- Subscriptions policies
CREATE POLICY "Users can view their own subscription" 
ON public.subscriptions FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own subscription" 
ON public.subscriptions FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscription" 
ON public.subscriptions FOR UPDATE 
USING (auth.uid() = user_id);

-- Monthly quiz usage policies
CREATE POLICY "Users can view their own quiz usage" 
ON public.monthly_quiz_usage FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own quiz usage" 
ON public.monthly_quiz_usage FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own quiz usage" 
ON public.monthly_quiz_usage FOR UPDATE 
USING (auth.uid() = user_id);

-- Function to get user subscription
CREATE OR REPLACE FUNCTION public.get_user_subscription(user_uuid uuid)
RETURNS subscription_plan
LANGUAGE sql
STABLE SECURITY DEFINER
AS $function$
  SELECT plan FROM public.subscriptions 
  WHERE user_id = user_uuid AND status = 'active'
  AND (expires_at IS NULL OR expires_at > now());
$function$;

-- Function to check if user can access feature
CREATE OR REPLACE FUNCTION public.can_access_feature(user_uuid uuid, feature_name text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
AS $function$
  SELECT CASE 
    WHEN feature_name = 'spaces' THEN 
      (SELECT plan FROM public.subscriptions 
       WHERE user_id = user_uuid AND status = 'active'
       AND (expires_at IS NULL OR expires_at > now())) IN ('monthly', 'intermediate', 'premium')
    WHEN feature_name = 'events' THEN 
      (SELECT plan FROM public.subscriptions 
       WHERE user_id = user_uuid AND status = 'active'
       AND (expires_at IS NULL OR expires_at > now())) IN ('monthly', 'intermediate', 'premium')
    WHEN feature_name = 'exclusive_content' THEN 
      (SELECT plan FROM public.subscriptions 
       WHERE user_id = user_uuid AND status = 'active'
       AND (expires_at IS NULL OR expires_at > now())) IN ('intermediate', 'premium')
    WHEN feature_name = 'lovable_remix' THEN 
      (SELECT plan FROM public.subscriptions 
       WHERE user_id = user_uuid AND status = 'active'
       AND (expires_at IS NULL OR expires_at > now())) = 'premium'
    ELSE false
  END;
$function$;

-- Function to get current month quiz count
CREATE OR REPLACE FUNCTION public.get_monthly_quiz_count(user_uuid uuid)
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
AS $function$
  SELECT COALESCE(quiz_count, 0) 
  FROM public.monthly_quiz_usage 
  WHERE user_id = user_uuid 
  AND month_year = to_char(now(), 'YYYY-MM');
$function$;

-- Function to increment quiz count
CREATE OR REPLACE FUNCTION public.increment_quiz_count(user_uuid uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  current_month TEXT;
  new_count INTEGER;
BEGIN
  current_month := to_char(now(), 'YYYY-MM');
  
  INSERT INTO public.monthly_quiz_usage (user_id, month_year, quiz_count)
  VALUES (user_uuid, current_month, 1)
  ON CONFLICT (user_id, month_year)
  DO UPDATE SET 
    quiz_count = monthly_quiz_usage.quiz_count + 1,
    updated_at = now()
  RETURNING quiz_count INTO new_count;
  
  RETURN new_count;
END;
$function$;

-- Trigger to create default subscription for new users
CREATE OR REPLACE FUNCTION public.handle_new_user_subscription()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  INSERT INTO public.subscriptions (user_id, plan)
  VALUES (NEW.id, 'free');
  RETURN NEW;
END;
$function$;

CREATE TRIGGER on_auth_user_created_subscription
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_subscription();

-- Update triggers for timestamps
CREATE TRIGGER update_subscriptions_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_monthly_quiz_usage_updated_at
  BEFORE UPDATE ON public.monthly_quiz_usage
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();