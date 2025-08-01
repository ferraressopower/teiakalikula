import { useState, useEffect } from 'react';
import { useGameActions } from './useGameActions';

export interface QuizResult {
  quizId: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  timeUsed: number;
  completedAt: string;
}

export function useQuizProgress() {
  const [completedQuizzes, setCompletedQuizzes] = useState<QuizResult[]>([]);
  const { actions } = useGameActions();

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('quiz-progress');
    if (saved) {
      try {
        setCompletedQuizzes(JSON.parse(saved));
      } catch (error) {
        console.error('Error loading quiz progress:', error);
      }
    }
  }, []);

  // Save to localStorage whenever completed quizzes change
  useEffect(() => {
    localStorage.setItem('quiz-progress', JSON.stringify(completedQuizzes));
  }, [completedQuizzes]);

  const completeQuiz = async (result: QuizResult) => {
    setCompletedQuizzes(prev => {
      // Remove any existing result for this quiz (shouldn't happen but safety first)
      const filtered = prev.filter(r => r.quizId !== result.quizId);
      return [...filtered, result];
    });

    // Track the quiz completion for gamification
    await actions.completeQuiz({
      quiz_id: result.quizId,
      score: result.score,
      correct_answers: result.correctAnswers,
      total_questions: result.totalQuestions,
      time_used: result.timeUsed,
      difficulty: result.score >= 0.8 ? 'hard' : 'normal' // Consider >80% as hard quiz
    });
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