import { useState, useEffect } from 'react';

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

  const completeQuiz = (result: QuizResult) => {
    setCompletedQuizzes(prev => {
      // Remove any existing result for this quiz (shouldn't happen but safety first)
      const filtered = prev.filter(r => r.quizId !== result.quizId);
      return [...filtered, result];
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