-- Update the comment notification trigger to include mention processing
CREATE OR REPLACE FUNCTION public.create_comment_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  post_owner_id UUID;
  commenter_name TEXT;
  mentioned_users TEXT[];
  mention_pattern TEXT := '@([a-zA-Z0-9_]+)';
  mention_match TEXT;
  mentioned_user_record RECORD;
BEGIN
  -- Get post owner and commenter name
  SELECT p.user_id, pr.display_name INTO post_owner_id, commenter_name
  FROM public.posts p
  LEFT JOIN public.profiles pr ON pr.user_id = NEW.user_id
  WHERE p.id = NEW.post_id;
  
  -- Don't notify if user comments on their own post
  IF post_owner_id != NEW.user_id THEN
    -- Create notification for post owner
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
  
  -- Process mentions in comment content
  FOR mention_match IN 
    SELECT regexp_matches(NEW.content, mention_pattern, 'gi') AS match
  LOOP
    -- Find users with matching display names (case insensitive)
    FOR mentioned_user_record IN
      SELECT user_id, display_name
      FROM public.profiles 
      WHERE LOWER(display_name) = LOWER(trim(mention_match, '@'))
        AND user_id != NEW.user_id  -- Don't notify self
    LOOP
      -- Create mention notification
      PERFORM public.create_notification(
        mentioned_user_record.user_id,
        'mention',
        '👋 Você foi mencionado',
        COALESCE(commenter_name, 'Alguém') || ' mencionou você em um comentário',
        NEW.post_id,
        NEW.user_id,
        NEW.id,
        NULL,
        'at-sign',
        '/?post=' || NEW.post_id
      );
    END LOOP;
  END LOOP;
  
  RETURN NEW;
END;
$$;

-- Create a function to process mentions in posts
CREATE OR REPLACE FUNCTION public.create_post_mention_notifications()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  poster_name TEXT;
  mention_pattern TEXT := '@([a-zA-Z0-9_]+)';
  mention_match TEXT;
  mentioned_user_record RECORD;
BEGIN
  -- Get poster name
  SELECT display_name INTO poster_name
  FROM public.profiles 
  WHERE user_id = NEW.user_id;
  
  -- Process mentions in post content
  FOR mention_match IN 
    SELECT regexp_matches(NEW.content_text, mention_pattern, 'gi') AS match
  LOOP
    -- Find users with matching display names (case insensitive)
    FOR mentioned_user_record IN
      SELECT user_id, display_name
      FROM public.profiles 
      WHERE LOWER(display_name) = LOWER(trim(mention_match, '@'))
        AND user_id != NEW.user_id  -- Don't notify self
    LOOP
      -- Create mention notification
      PERFORM public.create_notification(
        mentioned_user_record.user_id,
        'mention',
        '👋 Você foi mencionado',
        COALESCE(poster_name, 'Alguém') || ' mencionou você em um post',
        NEW.id,
        NEW.user_id,
        NULL,
        NULL,
        'at-sign',
        '/?post=' || NEW.id
      );
    END LOOP;
  END LOOP;
  
  RETURN NEW;
END;
$$;

-- Create trigger for post mentions
CREATE TRIGGER create_post_mention_notifications_trigger
  AFTER INSERT ON public.posts
  FOR EACH ROW
  EXECUTE FUNCTION public.create_post_mention_notifications();