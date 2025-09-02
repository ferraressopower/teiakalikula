
-- Create table for event posts
CREATE TABLE public.event_posts (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id),
  event_id uuid NOT NULL,
  content text NOT NULL,
  likes_count integer DEFAULT 0,
  comments_count integer DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create table for event post likes
CREATE TABLE public.event_post_likes (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id uuid NOT NULL REFERENCES public.event_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(post_id, user_id)
);

-- Create table for event post comments
CREATE TABLE public.event_post_comments (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id uuid NOT NULL REFERENCES public.event_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id),
  content text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.event_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_post_comments ENABLE ROW LEVEL SECURITY;

-- RLS policies for event_posts
CREATE POLICY "Event posts are viewable by registered users" 
  ON public.event_posts FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.event_registrations 
      WHERE event_registrations.event_id = event_posts.event_id 
      AND event_registrations.user_id = auth.uid()
    )
  );

CREATE POLICY "Registered users can create event posts" 
  ON public.event_posts FOR INSERT 
  WITH CHECK (
    auth.uid() = user_id AND 
    EXISTS (
      SELECT 1 FROM public.event_registrations 
      WHERE event_registrations.event_id = event_posts.event_id 
      AND event_registrations.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own event posts" 
  ON public.event_posts FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own event posts" 
  ON public.event_posts FOR DELETE 
  USING (auth.uid() = user_id);

-- RLS policies for event_post_likes
CREATE POLICY "Event post likes are viewable by registered users" 
  ON public.event_post_likes FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.event_posts ep
      JOIN public.event_registrations er ON ep.event_id = er.event_id
      WHERE ep.id = event_post_likes.post_id AND er.user_id = auth.uid()
    )
  );

CREATE POLICY "Registered users can like event posts" 
  ON public.event_post_likes FOR INSERT 
  WITH CHECK (
    auth.uid() = user_id AND 
    EXISTS (
      SELECT 1 FROM public.event_posts ep
      JOIN public.event_registrations er ON ep.event_id = er.event_id
      WHERE ep.id = event_post_likes.post_id AND er.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can remove their own event post likes" 
  ON public.event_post_likes FOR DELETE 
  USING (auth.uid() = user_id);

-- RLS policies for event_post_comments
CREATE POLICY "Event post comments are viewable by registered users" 
  ON public.event_post_comments FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.event_posts ep
      JOIN public.event_registrations er ON ep.event_id = er.event_id
      WHERE ep.id = event_post_comments.post_id AND er.user_id = auth.uid()
    )
  );

CREATE POLICY "Registered users can create event post comments" 
  ON public.event_post_comments FOR INSERT 
  WITH CHECK (
    auth.uid() = user_id AND 
    EXISTS (
      SELECT 1 FROM public.event_posts ep
      JOIN public.event_registrations er ON ep.event_id = er.event_id
      WHERE ep.id = event_post_comments.post_id AND er.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own event post comments" 
  ON public.event_post_comments FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own event post comments" 
  ON public.event_post_comments FOR DELETE 
  USING (auth.uid() = user_id);

-- Create functions to update likes and comments count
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

-- Create triggers to automatically update counts
CREATE TRIGGER event_post_likes_count_trigger
  AFTER INSERT OR DELETE ON public.event_post_likes
  FOR EACH ROW EXECUTE FUNCTION public.update_event_post_likes_count();

CREATE TRIGGER event_post_comments_count_trigger
  AFTER INSERT OR DELETE ON public.event_post_comments
  FOR EACH ROW EXECUTE FUNCTION public.update_event_post_comments_count();
