-- Fix notification links to redirect to home page with post focus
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
      '/?post=' || NEW.post_id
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
      '/?post=' || NEW.post_id
    );
  END IF;
  
  RETURN NEW;
END;
$$;