-- Create quizzes table
CREATE TABLE public.quizzes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('fácil', 'médio', 'difícil')),
  time_limit INTEGER NOT NULL DEFAULT 120, -- in seconds
  questions JSONB NOT NULL, -- Array of questions with alternatives and correct answers
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create quiz_completions table to track user quiz attempts
CREATE TABLE public.quiz_completions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  correct_answers INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  time_used INTEGER NOT NULL, -- in seconds
  difficulty TEXT NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, quiz_id) -- Prevent duplicate completions for same quiz
);

-- Enable RLS on both tables
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_completions ENABLE ROW LEVEL SECURITY;

-- RLS policies for quizzes table
CREATE POLICY "Quizzes are viewable by everyone" 
ON public.quizzes 
FOR SELECT 
USING (true);

CREATE POLICY "Only admins can create quizzes" 
ON public.quizzes 
FOR INSERT 
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Only creators can update their quizzes" 
ON public.quizzes 
FOR UPDATE 
USING (auth.uid() = created_by);

CREATE POLICY "Only creators can delete their quizzes" 
ON public.quizzes 
FOR DELETE 
USING (auth.uid() = created_by);

-- RLS policies for quiz_completions table
CREATE POLICY "Users can view their own quiz completions" 
ON public.quiz_completions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own quiz completions" 
ON public.quiz_completions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create trigger to update updated_at on quizzes
CREATE TRIGGER update_quizzes_updated_at
BEFORE UPDATE ON public.quizzes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to update user stats when quiz is completed
CREATE OR REPLACE FUNCTION public.update_quiz_stats()
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Update user stats for quiz completion
  INSERT INTO public.user_stats (user_id, quizzes_completed, hard_quizzes_completed)
  VALUES (
    NEW.user_id, 
    1,
    CASE WHEN NEW.difficulty = 'difícil' THEN 1 ELSE 0 END
  )
  ON CONFLICT (user_id) 
  DO UPDATE SET 
    quizzes_completed = user_stats.quizzes_completed + 1,
    hard_quizzes_completed = CASE 
      WHEN NEW.difficulty = 'difícil' 
      THEN user_stats.hard_quizzes_completed + 1 
      ELSE user_stats.hard_quizzes_completed 
    END,
    updated_at = now();
    
  RETURN NEW;
END;
$$;

-- Create trigger to call the function when quiz is completed
CREATE TRIGGER update_quiz_stats_trigger
AFTER INSERT ON public.quiz_completions
FOR EACH ROW
EXECUTE FUNCTION public.update_quiz_stats();