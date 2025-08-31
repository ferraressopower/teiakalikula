-- Create event_posts table
CREATE TABLE public.event_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  event_id UUID NOT NULL,
  content TEXT NOT NULL,
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create event_post_comments table
CREATE TABLE public.event_post_comments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID NOT NULL,
  user_id UUID NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create event_post_likes table
CREATE TABLE public.event_post_likes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID NOT NULL,
  user_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.event_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_post_likes ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for event_posts
CREATE POLICY "Event posts are viewable by registered users"
ON public.event_posts
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.event_registrations 
    WHERE event_id = event_posts.event_id 
    AND user_id = auth.uid()
  )
);

CREATE POLICY "Registered users can create event posts"
ON public.event_posts
FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  EXISTS (
    SELECT 1 FROM public.event_registrations 
    WHERE event_id = event_posts.event_id 
    AND user_id = auth.uid()
  )
);

CREATE POLICY "Users can update their own event posts"
ON public.event_posts
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own event posts"
ON public.event_posts
FOR DELETE
USING (auth.uid() = user_id);

-- Create RLS policies for event_post_comments
CREATE POLICY "Event post comments are viewable by registered users"
ON public.event_post_comments
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.event_posts ep
    JOIN public.event_registrations er ON ep.event_id = er.event_id
    WHERE ep.id = event_post_comments.post_id 
    AND er.user_id = auth.uid()
  )
);

CREATE POLICY "Registered users can create event post comments"
ON public.event_post_comments
FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  EXISTS (
    SELECT 1 FROM public.event_posts ep
    JOIN public.event_registrations er ON ep.event_id = er.event_id
    WHERE ep.id = event_post_comments.post_id 
    AND er.user_id = auth.uid()
  )
);

CREATE POLICY "Users can update their own event post comments"
ON public.event_post_comments
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own event post comments"
ON public.event_post_comments
FOR DELETE
USING (auth.uid() = user_id);

-- Create RLS policies for event_post_likes
CREATE POLICY "Event post likes are viewable by registered users"
ON public.event_post_likes
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.event_posts ep
    JOIN public.event_registrations er ON ep.event_id = er.event_id
    WHERE ep.id = event_post_likes.post_id 
    AND er.user_id = auth.uid()
  )
);

CREATE POLICY "Registered users can like event posts"
ON public.event_post_likes
FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  EXISTS (
    SELECT 1 FROM public.event_posts ep
    JOIN public.event_registrations er ON ep.event_id = er.event_id
    WHERE ep.id = event_post_likes.post_id 
    AND er.user_id = auth.uid()
  )
);

CREATE POLICY "Users can remove their own event post likes"
ON public.event_post_likes
FOR DELETE
USING (auth.uid() = user_id);

-- Create triggers for timestamps
CREATE TRIGGER update_event_posts_updated_at
BEFORE UPDATE ON public.event_posts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_event_post_comments_updated_at
BEFORE UPDATE ON public.event_post_comments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create triggers to update counts
CREATE OR REPLACE FUNCTION public.update_event_post_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.event_posts 
    SET likes_count = (
      SELECT COUNT(*) FROM public.event_post_likes WHERE post_id = NEW.post_id
    )
    WHERE id = NEW.post_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.event_posts 
    SET likes_count = (
      SELECT COUNT(*) FROM public.event_post_likes WHERE post_id = OLD.post_id
    )
    WHERE id = OLD.post_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.update_event_post_comments_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.event_posts 
    SET comments_count = (
      SELECT COUNT(*) FROM public.event_post_comments WHERE post_id = NEW.post_id
    )
    WHERE id = NEW.post_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.event_posts 
    SET comments_count = (
      SELECT COUNT(*) FROM public.event_post_comments WHERE post_id = OLD.post_id
    )
    WHERE id = OLD.post_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER event_post_likes_count_trigger
AFTER INSERT OR DELETE ON public.event_post_likes
FOR EACH ROW
EXECUTE FUNCTION public.update_event_post_likes_count();

CREATE TRIGGER event_post_comments_count_trigger
AFTER INSERT OR DELETE ON public.event_post_comments
FOR EACH ROW
EXECUTE FUNCTION public.update_event_post_comments_count();