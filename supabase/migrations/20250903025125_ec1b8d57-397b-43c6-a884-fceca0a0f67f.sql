-- Create notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  related_post_id UUID,
  related_user_id UUID,
  related_comment_id UUID,
  related_quiz_id UUID,
  icon TEXT,
  link TEXT
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own notifications" 
ON public.notifications 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications" 
ON public.notifications 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Users can update their own notifications" 
ON public.notifications 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_notifications_updated_at
BEFORE UPDATE ON public.notifications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to create notifications
CREATE OR REPLACE FUNCTION public.create_notification(
  p_user_id UUID,
  p_type TEXT,
  p_title TEXT,
  p_message TEXT,
  p_related_post_id UUID DEFAULT NULL,
  p_related_user_id UUID DEFAULT NULL,
  p_related_comment_id UUID DEFAULT NULL,
  p_related_quiz_id UUID DEFAULT NULL,
  p_icon TEXT DEFAULT NULL,
  p_link TEXT DEFAULT NULL
) RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  notification_id UUID;
BEGIN
  INSERT INTO public.notifications (
    user_id,
    type,
    title,
    message,
    related_post_id,
    related_user_id,
    related_comment_id,
    related_quiz_id,
    icon,
    link
  ) VALUES (
    p_user_id,
    p_type,
    p_title,
    p_message,
    p_related_post_id,
    p_related_user_id,
    p_related_comment_id,
    p_related_quiz_id,
    p_icon,
    p_link
  ) RETURNING id INTO notification_id;
  
  RETURN notification_id;
END;
$$;

-- Create triggers for automatic notifications
CREATE OR REPLACE FUNCTION public.create_like_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  post_owner_id UUID;
  liker_name TEXT;
BEGIN
  -- Get post owner and liker name
  SELECT p.user_id, pr.display_name INTO post_owner_id, liker_name
  FROM public.posts p
  LEFT JOIN public.profiles pr ON pr.user_id = NEW.user_id
  WHERE p.id = NEW.post_id;
  
  -- Don't notify if user likes their own post
  IF post_owner_id != NEW.user_id THEN
    -- Create notification
    PERFORM public.create_notification(
      post_owner_id,
      'like',
      'Nova curtida',
      COALESCE(liker_name, 'Alguém') || ' curtiu sua publicação',
      NEW.post_id,
      NEW.user_id,
      NULL,
      NULL,
      'heart',
      '/post/' || NEW.post_id
    );
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_comment_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  post_owner_id UUID;
  commenter_name TEXT;
BEGIN
  -- Get post owner and commenter name
  SELECT p.user_id, pr.display_name INTO post_owner_id, commenter_name
  FROM public.posts p
  LEFT JOIN public.profiles pr ON pr.user_id = NEW.user_id
  WHERE p.id = NEW.post_id;
  
  -- Don't notify if user comments on their own post
  IF post_owner_id != NEW.user_id THEN
    -- Create notification
    PERFORM public.create_notification(
      post_owner_id,
      'comment',
      'Novo comentário',
      COALESCE(commenter_name, 'Alguém') || ' comentou na sua publicação',
      NEW.post_id,
      NEW.user_id,
      NEW.id,
      NULL,
      'message-circle',
      '/post/' || NEW.post_id
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create triggers
CREATE TRIGGER create_like_notification_trigger
AFTER INSERT ON public.post_likes
FOR EACH ROW
EXECUTE FUNCTION public.create_like_notification();

CREATE TRIGGER create_comment_notification_trigger
AFTER INSERT ON public.post_comments
FOR EACH ROW
EXECUTE FUNCTION public.create_comment_notification();