import { useState, useEffect } from 'react';

export interface Achievement {
  id: number;
  name: string;
  description: string;
  category: string;
  points: number; // Points awarded when unlocked
  complexity: 'basic' | 'intermediate' | 'advanced';
  unlocked: boolean;
  date?: string;
  progress?: number;
  target?: number;
  icon: string;
  iconColor: string;
}

export interface UserProgress {
  quizzesCompleted: number;
  hardQuizzesCompleted: number;
  postsCommented: number;
  visualPostsCreated: number;
  contentShared: number;
  groupsJoined: number;
  basicAchievementsUnlocked: number;
}

// Mock user progress - em uma aplicação real, isso viria do backend
const mockProgress: UserProgress = {
  quizzesCompleted: 7,
  hardQuizzesCompleted: 2,
  postsCommented: 18,
  visualPostsCreated: 3,
  contentShared: 6,
  groupsJoined: 8,
  basicAchievementsUnlocked: 4,
};

const achievementsData: Achievement[] = [
  {
    id: 1,
    name: "Primeiro Post",
    description: "Publique seu primeiro post na comunidade",
    category: "Básico",
    points: 20,
    complexity: 'basic',
    unlocked: true,
    date: "15 de março, 2024",
    icon: "🎉",
    iconColor: "text-yellow-500"
  },
  {
    id: 2,
    name: "Conversador",
    description: "Faça 10 comentários em posts de outros membros",
    category: "Social",
    points: 20,
    complexity: 'basic',
    unlocked: true,
    date: "20 de março, 2024",
    icon: "💬",
    iconColor: "text-blue-500"
  },
  {
    id: 3,
    name: "Popular",
    description: "Receba 50 likes em seus posts",
    category: "Engajamento",
    points: 40,
    complexity: 'intermediate',
    unlocked: true,
    date: "2 de abril, 2024",
    icon: "❤️",
    iconColor: "text-red-500"
  },
  {
    id: 4,
    name: "Líder de Grupo",
    description: "Crie e administre um grupo na comunidade",
    category: "Liderança",
    points: 40,
    complexity: 'intermediate',
    unlocked: false,
    progress: 0,
    target: 1,
    icon: "👑",
    iconColor: "text-purple-500"
  },
  {
    id: 5,
    name: "Veterano",
    description: "Seja membro ativo por 6 meses",
    category: "Tempo",
    points: 75,
    complexity: 'advanced',
    unlocked: false,
    progress: 3,
    target: 6,
    icon: "🛡️",
    iconColor: "text-orange-500"
  },
  {
    id: 6,
    name: "Colaborador",
    description: "Ajude 25 membros respondendo suas dúvidas",
    category: "Ajuda",
    points: 40,
    complexity: 'intermediate',
    unlocked: false,
    progress: 18,
    target: 25,
    icon: "🏆",
    iconColor: "text-cyan-500"
  },
  {
    id: 7,
    name: "Especialista",
    description: "Tenha posts com mais de 1000 visualizações",
    category: "Expertise",
    points: 75,
    complexity: 'advanced',
    unlocked: false,
    progress: 750,
    target: 1000,
    icon: "🎯",
    iconColor: "text-indigo-500"
  },
  // New achievements
  {
    id: 8,
    name: "Aprendiz Rápido",
    description: "Conclua seu primeiro quiz",
    category: "Aprendizado",
    points: 20,
    complexity: 'basic',
    unlocked: mockProgress.quizzesCompleted >= 1,
    date: mockProgress.quizzesCompleted >= 1 ? "10 de janeiro, 2024" : undefined,
    icon: "🚀",
    iconColor: "text-green-500"
  },
  {
    id: 9,
    name: "Maratonista de Quiz",
    description: "Conclua 10 quizzes",
    category: "Aprendizado",
    points: 40,
    complexity: 'intermediate',
    unlocked: mockProgress.quizzesCompleted >= 10,
    progress: mockProgress.quizzesCompleted,
    target: 10,
    date: mockProgress.quizzesCompleted >= 10 ? "25 de janeiro, 2024" : undefined,
    icon: "🏃",
    iconColor: "text-blue-600"
  },
  {
    id: 10,
    name: "Mestre do Desafio",
    description: "Conclua 3 quizzes no nível difícil",
    category: "Aprendizado",
    points: 75,
    complexity: 'advanced',
    unlocked: mockProgress.hardQuizzesCompleted >= 3,
    progress: mockProgress.hardQuizzesCompleted,
    target: 3,
    date: mockProgress.hardQuizzesCompleted >= 3 ? "5 de fevereiro, 2024" : undefined,
    icon: "⚔️",
    iconColor: "text-red-600"
  },
  {
    id: 11,
    name: "Comunicador",
    description: "Comente em 25 posts de outros membros",
    category: "Interação",
    points: 40,
    complexity: 'intermediate',
    unlocked: mockProgress.postsCommented >= 25,
    progress: mockProgress.postsCommented,
    target: 25,
    date: mockProgress.postsCommented >= 25 ? "12 de fevereiro, 2024" : undefined,
    icon: "💭",
    iconColor: "text-purple-600"
  },
  {
    id: 12,
    name: "Criador Visual",
    description: "Crie 5 posts com imagem ou vídeo",
    category: "Participação",
    points: 40,
    complexity: 'intermediate',
    unlocked: mockProgress.visualPostsCreated >= 5,
    progress: mockProgress.visualPostsCreated,
    target: 5,
    date: mockProgress.visualPostsCreated >= 5 ? "18 de fevereiro, 2024" : undefined,
    icon: "🎨",
    iconColor: "text-pink-500"
  },
  {
    id: 13,
    name: "Engajador",
    description: "Compartilhe 10 conteúdos na comunidade",
    category: "Engajamento",
    points: 40,
    complexity: 'intermediate',
    unlocked: mockProgress.contentShared >= 10,
    progress: mockProgress.contentShared,
    target: 10,
    date: mockProgress.contentShared >= 10 ? "22 de fevereiro, 2024" : undefined,
    icon: "🔄",
    iconColor: "text-teal-500"
  },
  {
    id: 14,
    name: "Conector",
    description: "Participe de 10 grupos diferentes",
    category: "Participação",
    points: 40,
    complexity: 'intermediate',
    unlocked: mockProgress.groupsJoined >= 10,
    progress: mockProgress.groupsJoined,
    target: 10,
    date: mockProgress.groupsJoined >= 10 ? "28 de fevereiro, 2024" : undefined,
    icon: "🔗",
    iconColor: "text-emerald-500"
  },
  {
    id: 15,
    name: "Conclusivo",
    description: "Desbloqueie 5 conquistas básicas",
    category: "Metamarco",
    points: 75,
    complexity: 'advanced',
    unlocked: mockProgress.basicAchievementsUnlocked >= 5,
    progress: mockProgress.basicAchievementsUnlocked,
    target: 5,
    date: mockProgress.basicAchievementsUnlocked >= 5 ? "1 de março, 2024" : undefined,
    icon: "⭐",
    iconColor: "text-amber-500"
  }
];

export function useAchievements() {
  const [achievements, setAchievements] = useState<Achievement[]>(achievementsData);
  const [userProgress, setUserProgress] = useState<UserProgress>(mockProgress);

  // Update basic achievements count when achievements change
  useEffect(() => {
    const basicUnlocked = achievements.filter(a => a.unlocked && a.complexity === 'basic').length;
    if (basicUnlocked !== userProgress.basicAchievementsUnlocked) {
      setUserProgress(prev => ({
        ...prev,
        basicAchievementsUnlocked: basicUnlocked
      }));
      
      // Update the Conclusivo achievement if needed
      setAchievements(prev => prev.map(achievement => {
        if (achievement.id === 15) { // Conclusivo achievement
          return {
            ...achievement,
            unlocked: basicUnlocked >= 5,
            progress: basicUnlocked,
            date: basicUnlocked >= 5 && !achievement.unlocked ? new Date().toLocaleDateString('pt-BR') : achievement.date
          };
        }
        return achievement;
      }));
    }
  }, [achievements, userProgress.basicAchievementsUnlocked]);

  const totalPoints = achievements
    .filter(a => a.unlocked)
    .reduce((sum, a) => sum + a.points, 0);

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const inProgressCount = achievements.filter(a => !a.unlocked).length;
  const completionPercentage = Math.round((unlockedCount / achievements.length) * 100);

  return {
    achievements,
    userProgress,
    totalPoints,
    unlockedCount,
    inProgressCount,
    completionPercentage,
    setUserProgress,
    setAchievements
  };
}