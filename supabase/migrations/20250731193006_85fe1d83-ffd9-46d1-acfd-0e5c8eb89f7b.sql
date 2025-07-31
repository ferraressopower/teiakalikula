-- Remove the existing foreign key constraint that references profiles
ALTER TABLE public.posts DROP CONSTRAINT IF EXISTS posts_user_id_fkey;

-- Create a foreign key that references auth.users directly
ALTER TABLE public.posts 
ADD CONSTRAINT posts_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Insert profile for current user if it doesn't exist
INSERT INTO public.profiles (user_id, display_name, gamification_level, gamification_points)
SELECT 
  'b8428c86-41c6-4e08-ad58-9e7c2c042b51'::uuid,
  'Usuário',
  1,
  0
WHERE NOT EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE user_id = 'b8428c86-41c6-4e08-ad58-9e7c2c042b51'::uuid
);

-- Create trigger to automatically create profile when user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name, gamification_level, gamification_points)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'display_name', NEW.email, 'Usuário'),
    1,
    0
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- Create trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();