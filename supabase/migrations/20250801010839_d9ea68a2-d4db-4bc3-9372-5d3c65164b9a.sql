-- Create user achievements table to track unlocked achievements
CREATE TABLE public.user_achievements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id INTEGER NOT NULL,
  unlocked_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  points_earned INTEGER NOT NULL DEFAULT 0,
  UNIQUE(user_id, achievement_id)
);

-- Create user actions table to track user activities for gamification
CREATE TABLE public.user_actions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  action_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user stats table for aggregated data
CREATE TABLE public.user_stats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  posts_created INTEGER DEFAULT 0,
  posts_commented INTEGER DEFAULT 0,
  likes_received INTEGER DEFAULT 0,
  groups_joined INTEGER DEFAULT 0,
  groups_created INTEGER DEFAULT 0,
  quizzes_completed INTEGER DEFAULT 0,
  hard_quizzes_completed INTEGER DEFAULT 0,
  visual_posts_created INTEGER DEFAULT 0,
  content_shared INTEGER DEFAULT 0,
  member_since TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_stats ENABLE ROW LEVEL SECURITY;

-- Create policies for user_achievements
CREATE POLICY "Users can view their own achievements" 
ON public.user_achievements 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own achievements" 
ON public.user_achievements 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create policies for user_actions  
CREATE POLICY "Users can view their own actions" 
ON public.user_actions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own actions" 
ON public.user_actions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create policies for user_stats
CREATE POLICY "Users can view their own stats" 
ON public.user_stats 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own stats" 
ON public.user_stats 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own stats" 
ON public.user_stats 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create function to initialize user stats when user signs up
CREATE OR REPLACE FUNCTION public.initialize_user_stats()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_stats (user_id, member_since)
  VALUES (NEW.id, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to initialize user stats
CREATE TRIGGER on_auth_user_created_stats
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.initialize_user_stats();

-- Create function to update user stats
CREATE OR REPLACE FUNCTION public.update_user_stats_trigger()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_TABLE_NAME = 'posts' AND TG_OP = 'INSERT' THEN
    INSERT INTO public.user_stats (user_id, posts_created)
    VALUES (NEW.user_id, 1)
    ON CONFLICT (user_id) 
    DO UPDATE SET 
      posts_created = user_stats.posts_created + 1,
      updated_at = now();
      
    -- Track visual posts
    IF NEW.content_image IS NOT NULL OR NEW.content_video IS NOT NULL THEN
      UPDATE public.user_stats 
      SET 
        visual_posts_created = visual_posts_created + 1,
        updated_at = now()
      WHERE user_id = NEW.user_id;
    END IF;
    
  ELSIF TG_TABLE_NAME = 'post_comments' AND TG_OP = 'INSERT' THEN
    INSERT INTO public.user_stats (user_id, posts_commented)
    VALUES (NEW.user_id, 1)
    ON CONFLICT (user_id) 
    DO UPDATE SET 
      posts_commented = user_stats.posts_commented + 1,
      updated_at = now();
      
  ELSIF TG_TABLE_NAME = 'group_members' AND TG_OP = 'INSERT' THEN
    INSERT INTO public.user_stats (user_id, groups_joined)
    VALUES (NEW.user_id, 1)
    ON CONFLICT (user_id) 
    DO UPDATE SET 
      groups_joined = user_stats.groups_joined + 1,
      updated_at = now();
      
  ELSIF TG_TABLE_NAME = 'groups' AND TG_OP = 'INSERT' THEN
    INSERT INTO public.user_stats (user_id, groups_created)
    VALUES (NEW.created_by, 1)
    ON CONFLICT (user_id) 
    DO UPDATE SET 
      groups_created = user_stats.groups_created + 1,
      updated_at = now();
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers to update user stats
CREATE TRIGGER update_stats_on_post_insert
  AFTER INSERT ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.update_user_stats_trigger();

CREATE TRIGGER update_stats_on_comment_insert
  AFTER INSERT ON public.post_comments
  FOR EACH ROW EXECUTE FUNCTION public.update_user_stats_trigger();

CREATE TRIGGER update_stats_on_group_member_insert
  AFTER INSERT ON public.group_members
  FOR EACH ROW EXECUTE FUNCTION public.update_user_stats_trigger();

CREATE TRIGGER update_stats_on_group_insert
  AFTER INSERT ON public.groups
  FOR EACH ROW EXECUTE FUNCTION public.update_user_stats_trigger();

-- Create function to handle likes received count
CREATE OR REPLACE FUNCTION public.update_likes_received_count()
RETURNS TRIGGER AS $$
DECLARE
  post_owner_id UUID;
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Get the post owner
    SELECT user_id INTO post_owner_id FROM public.posts WHERE id = NEW.post_id;
    
    -- Update likes received for post owner
    INSERT INTO public.user_stats (user_id, likes_received)
    VALUES (post_owner_id, 1)
    ON CONFLICT (user_id) 
    DO UPDATE SET 
      likes_received = user_stats.likes_received + 1,
      updated_at = now();
      
  ELSIF TG_OP = 'DELETE' THEN
    -- Get the post owner
    SELECT user_id INTO post_owner_id FROM public.posts WHERE id = OLD.post_id;
    
    -- Decrease likes received for post owner
    UPDATE public.user_stats 
    SET 
      likes_received = GREATEST(0, likes_received - 1),
      updated_at = now()
    WHERE user_id = post_owner_id;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for likes received
CREATE TRIGGER update_likes_received_on_like_change
  AFTER INSERT OR DELETE ON public.post_likes
  FOR EACH ROW EXECUTE FUNCTION public.update_likes_received_count();

-- Create function to check and unlock achievements
CREATE OR REPLACE FUNCTION public.check_and_unlock_achievements()
RETURNS TRIGGER AS $$
DECLARE
  stats_record RECORD;
  achievement_unlocked BOOLEAN;
BEGIN
  -- Get current user stats
  SELECT * INTO stats_record FROM public.user_stats WHERE user_id = NEW.user_id;
  
  -- Check for Primeiro Post (first post)
  IF stats_record.posts_created = 1 THEN
    INSERT INTO public.user_achievements (user_id, achievement_id, points_earned)
    VALUES (NEW.user_id, 1, 20)
    ON CONFLICT (user_id, achievement_id) DO NOTHING;
  END IF;
  
  -- Check for Conversador (10 comments)
  IF stats_record.posts_commented >= 10 THEN
    INSERT INTO public.user_achievements (user_id, achievement_id, points_earned)
    VALUES (NEW.user_id, 2, 20)
    ON CONFLICT (user_id, achievement_id) DO NOTHING;
  END IF;
  
  -- Check for Popular (50 likes received)
  IF stats_record.likes_received >= 50 THEN
    INSERT INTO public.user_achievements (user_id, achievement_id, points_earned)
    VALUES (NEW.user_id, 3, 40)
    ON CONFLICT (user_id, achievement_id) DO NOTHING;
  END IF;
  
  -- Check for Criador Visual (5 visual posts)
  IF stats_record.visual_posts_created >= 5 THEN
    INSERT INTO public.user_achievements (user_id, achievement_id, points_earned)
    VALUES (NEW.user_id, 12, 40)
    ON CONFLICT (user_id, achievement_id) DO NOTHING;
  END IF;
  
  -- Check for Conector (10 groups joined)
  IF stats_record.groups_joined >= 10 THEN
    INSERT INTO public.user_achievements (user_id, achievement_id, points_earned)
    VALUES (NEW.user_id, 14, 40)
    ON CONFLICT (user_id, achievement_id) DO NOTHING;
  END IF;
  
  -- Check for Líder de Grupo (create a group)
  IF stats_record.groups_created >= 1 THEN
    INSERT INTO public.user_achievements (user_id, achievement_id, points_earned)
    VALUES (NEW.user_id, 4, 40)
    ON CONFLICT (user_id, achievement_id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to check achievements when stats are updated
CREATE TRIGGER check_achievements_on_stats_update
  AFTER INSERT OR UPDATE ON public.user_stats
  FOR EACH ROW EXECUTE FUNCTION public.check_and_unlock_achievements();

-- Create updated_at trigger for user_stats
CREATE TRIGGER update_user_stats_updated_at
  BEFORE UPDATE ON public.user_stats
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();