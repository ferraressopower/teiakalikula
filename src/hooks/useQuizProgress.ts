import { useState, useEffect } from 'react';
import { useQuizzes } from './useQuizzes';
import { useAuth } from '@/contexts/AuthContext';
import { useRealAchievements } from './useRealAchievements';
import { trackEvent } from '@/utils/adminEventTracker';

export interface QuizResult {
  quizId: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  timeUsed: number;
  completedAt: string;
}

export function useQuizProgress() {
  const { user } = useAuth();
  const { completions, completeQuiz: completeQuizDB } = useQuizzes();
  const { refreshData } = useRealAchievements();
  const [completedQuizzes, setCompletedQuizzes] = useState<QuizResult[]>([]);

  // Convert database completions to legacy format for compatibility
  useEffect(() => {
    const converted = completions.map(completion => ({
      quizId: completion.quiz_id,
      score: completion.score,
      correctAnswers: completion.correct_answers,
      totalQuestions: completion.total_questions,
      timeUsed: completion.time_used,
      completedAt: completion.completed_at
    }));
    setCompletedQuizzes(converted);
  }, [completions]);

  const completeQuiz = async (result: QuizResult) => {
    if (!user?.id) return;

    // Save to database
    const completion = await completeQuizDB({
      quiz_id: result.quizId,
      score: result.score,
      correct_answers: result.correctAnswers,
      total_questions: result.totalQuestions,
      time_used: result.timeUsed,
      difficulty: result.score >= 80 ? 'difícil' : result.score >= 60 ? 'médio' : 'fácil'
    });

    if (completion) {
      // Update local state to reflect database change
      const newResult = {
        quizId: completion.quiz_id,
        score: completion.score,
        correctAnswers: completion.correct_answers,
        totalQuestions: completion.total_questions,
        timeUsed: completion.time_used,
        completedAt: completion.completed_at
      };

      setCompletedQuizzes(prev => {
        const filtered = prev.filter(r => r.quizId !== result.quizId);
        return [...filtered, newResult];
      });

      // Refresh achievements after quiz completion
      refreshData();

      // Track event for automations
      trackEvent('quiz_completed', { quiz_id: result.quizId, score: result.score });
    }
  };

  const isQuizCompleted = (quizId: string) => {
    return completedQuizzes.some(r => r.quizId === quizId);
  };

  const getQuizResult = (quizId: string) => {
    return completedQuizzes.find(r => r.quizId === quizId);
  };

  return {
    completedQuizzes,
    completeQuiz,
    isQuizCompleted,
    getQuizResult
  };
}