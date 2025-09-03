import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from './useNotifications';

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  time_limit: number;
  difficulty: 'fácil' | 'médio' | 'difícil';
  questions: QuizQuestion[];
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  alternatives: string[];
  correctAnswer: number;
}

export interface QuizCompletion {
  id: string;
  user_id: string;
  quiz_id: string;
  score: number;
  correct_answers: number;
  total_questions: number;
  time_used: number;
  difficulty: string;
  completed_at: string;
}

export function useQuizzes() {
  const { user } = useAuth();
  const { createQuizNotification } = useNotifications();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [completions, setCompletions] = useState<QuizCompletion[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch quizzes
  const fetchQuizzes = async () => {
    try {
      const { data, error } = await supabase
        .from('quizzes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedQuizzes: Quiz[] = data?.map(quiz => ({
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        time_limit: quiz.time_limit,
        difficulty: quiz.difficulty as 'fácil' | 'médio' | 'difícil',
        questions: Array.isArray(quiz.questions) 
          ? (quiz.questions as unknown) as QuizQuestion[]
          : typeof quiz.questions === 'string' 
            ? JSON.parse(quiz.questions) as QuizQuestion[]
            : [],
        created_by: quiz.created_by,
        created_at: quiz.created_at,
        updated_at: quiz.updated_at
      })) || [];

      setQuizzes(formattedQuizzes);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    }
  };

  // Fetch user quiz completions
  const fetchCompletions = async () => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('quiz_completions')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;

      setCompletions(data || []);
    } catch (error) {
      console.error('Error fetching quiz completions:', error);
    }
  };

  // Create a new quiz (admin only)
  const createQuiz = async (quiz: Omit<Quiz, 'id' | 'created_by' | 'created_at' | 'updated_at'>) => {
    if (!user?.id) {
      console.error('User not authenticated');
      throw new Error('User not authenticated');
    }

    console.log('Creating quiz with data:', quiz);
    console.log('User ID:', user.id);

    try {
      const quizData = {
        title: quiz.title,
        description: quiz.description,
        time_limit: quiz.time_limit,
        difficulty: quiz.difficulty,
        questions: JSON.stringify(quiz.questions), // Convert to JSON string for JSONB storage
        created_by: user.id
      };

      console.log('Inserting quiz data:', quizData);

      const { data, error } = await supabase
        .from('quizzes')
        .insert(quizData)
        .select()
        .single();

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      console.log('Quiz created successfully:', data);

      const newQuiz: Quiz = {
        id: data.id,
        title: data.title,
        description: data.description,
        time_limit: data.time_limit,
        difficulty: data.difficulty as 'fácil' | 'médio' | 'difícil',
        questions: Array.isArray(data.questions) 
          ? (data.questions as unknown) as QuizQuestion[]
          : typeof data.questions === 'string' 
            ? JSON.parse(data.questions) as QuizQuestion[]
            : [],
        created_by: data.created_by,
        created_at: data.created_at,
        updated_at: data.updated_at
      };

      setQuizzes(prev => [newQuiz, ...prev]);
      return newQuiz;
    } catch (error) {
      console.error('Error creating quiz:', error);
      throw error;
    }
  };

  // Complete a quiz
  const completeQuiz = async (completion: {
    quiz_id: string;
    score: number;
    correct_answers: number;
    total_questions: number;
    time_used: number;
    difficulty: string;
  }) => {
    if (!user?.id) return null;

    try {
      const { data, error } = await supabase
        .from('quiz_completions')
        .insert({
          user_id: user.id,
          ...completion
        })
        .select()
        .single();

      if (error) throw error;

      const newCompletion: QuizCompletion = {
        id: data.id,
        user_id: data.user_id,
        quiz_id: data.quiz_id,
        score: data.score,
        correct_answers: data.correct_answers,
        total_questions: data.total_questions,
        time_used: data.time_used,
        difficulty: data.difficulty,
        completed_at: data.completed_at
      };

      setCompletions(prev => [...prev, newCompletion]);
      
      // Create notification for perfect score
      if (newCompletion.score === 100) {
        const quiz = quizzes.find(q => q.id === completion.quiz_id);
        if (quiz) {
          await createQuizNotification(quiz.title, newCompletion.score);
        }
      }
      
      return newCompletion;
    } catch (error) {
      console.error('Error completing quiz:', error);
      return null;
    }
  };

  // Delete a quiz (admin only)
  const deleteQuiz = async (quizId: string) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    try {
      const { error } = await supabase
        .from('quizzes')
        .delete()
        .eq('id', quizId);

      if (error) throw error;

      setQuizzes(prev => prev.filter(quiz => quiz.id !== quizId));
      return true;
    } catch (error) {
      console.error('Error deleting quiz:', error);
      throw error;
    }
  };

  // Check if user completed a quiz
  const isQuizCompleted = (quizId: string) => {
    return completions.some(completion => completion.quiz_id === quizId);
  };

  // Get quiz completion result
  const getQuizResult = (quizId: string) => {
    return completions.find(completion => completion.quiz_id === quizId);
  };

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchQuizzes(), fetchCompletions()]);
      setLoading(false);
    };

    loadData();
  }, [user?.id]);

  return {
    quizzes,
    completions,
    loading,
    createQuiz,
    completeQuiz,
    deleteQuiz,
    isQuizCompleted,
    getQuizResult,
    refetch: async () => {
      await Promise.all([fetchQuizzes(), fetchCompletions()]);
    }
  };
}