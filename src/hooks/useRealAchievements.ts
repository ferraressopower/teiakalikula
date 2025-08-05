import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface Achievement {
  id: number;
  name: string;
  description: string;
  category: string;
  points: number;
  complexity: 'basic' | 'intermediate' | 'advanced';
  unlocked: boolean;
  date?: string;
  progress?: number;
  target?: number;
  icon: string;
  iconColor: string;
}

export interface UserStats {
  posts_created: number;
  posts_commented: number;
  likes_received: number;
  groups_joined: number;
  groups_created: number;
  visual_posts_created: number;
  quizzes_completed: number;
  hard_quizzes_completed: number;
  content_shared: number;
  member_since: string;
}

// Definição das conquistas disponíveis
const achievementsData: Omit<Achievement, 'unlocked' | 'progress' | 'date'>[] = [
  {
    id: 1,
    name: "Primeiro Post",
    description: "Publique seu primeiro post na comunidade",
    category: "Básico",
    points: 20,
    complexity: 'basic',
    target: 1,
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
    target: 10,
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
    target: 50,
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
    target: 1,
    icon: "👑",
    iconColor: "text-purple-500"
  },
  {
    id: 12,
    name: "Criador Visual",
    description: "Crie 5 posts com imagem ou vídeo",
    category: "Participação",
    points: 40,
    complexity: 'intermediate',
    target: 5,
    icon: "🎨",
    iconColor: "text-pink-500"
  },
  {
    id: 14,
    name: "Conector",
    description: "Participe de 10 grupos diferentes",
    category: "Participação",
    points: 40,
    complexity: 'intermediate',
    target: 10,
    icon: "🔗",
    iconColor: "text-emerald-500"
  },
  {
    id: 8,
    name: "Aprendiz Rápido",
    description: "Conclua seu primeiro quiz",
    category: "Aprendizado",
    points: 20,
    complexity: 'basic',
    target: 1,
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
    target: 10,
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
    target: 3,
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
    target: 25,
    icon: "💭",
    iconColor: "text-purple-600"
  },
  {
    id: 13,
    name: "Engajador",
    description: "Compartilhe 10 conteúdos na comunidade",
    category: "Engajamento",
    points: 40,
    complexity: 'intermediate',
    target: 10,
    icon: "🔄",
    iconColor: "text-teal-500"
  }
];

export function useRealAchievements() {
  const { user } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [userAchievements, setUserAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;

    const fetchUserData = async () => {
      try {
        // Buscar estatísticas do usuário
        const { data: stats } = await supabase
          .from('user_stats')
          .select('*')
          .eq('user_id', user.id)
          .single();

        // Buscar conquistas desbloqueadas do usuário
        const { data: unlockedAchievements } = await supabase
          .from('user_achievements')
          .select('*')
          .eq('user_id', user.id);

        setUserStats(stats || {
          posts_created: 0,
          posts_commented: 0,
          likes_received: 0,
          groups_joined: 0,
          groups_created: 0,
          visual_posts_created: 0,
          quizzes_completed: 0,
          hard_quizzes_completed: 0,
          content_shared: 0,
          member_since: new Date().toISOString()
        });

        setUserAchievements(unlockedAchievements || []);

        // Processar conquistas com base nas estatísticas
        const processedAchievements = achievementsData.map(achievement => {
          const unlockedData = unlockedAchievements?.find(ua => ua.achievement_id === achievement.id);
          
          let progress = 0;
          let unlocked = false;

          // Verificar progresso baseado no tipo de conquista
          switch (achievement.id) {
            case 1: // Primeiro Post
              progress = stats?.posts_created || 0;
              unlocked = progress >= 1;
              break;
            case 2: // Conversador
              progress = stats?.posts_commented || 0;
              unlocked = progress >= 10;
              break;
            case 3: // Popular
              progress = stats?.likes_received || 0;
              unlocked = progress >= 50;
              break;
            case 4: // Líder de Grupo
              progress = stats?.groups_created || 0;
              unlocked = progress >= 1;
              break;
            case 12: // Criador Visual
              progress = stats?.visual_posts_created || 0;
              unlocked = progress >= 5;
              break;
            case 14: // Conector
              progress = stats?.groups_joined || 0;
              unlocked = progress >= 10;
              break;
            case 8: // Aprendiz Rápido
              progress = stats?.quizzes_completed || 0;
              unlocked = progress >= 1;
              break;
            case 9: // Maratonista de Quiz
              progress = stats?.quizzes_completed || 0;
              unlocked = progress >= 10;
              break;
            case 10: // Mestre do Desafio
              progress = stats?.hard_quizzes_completed || 0;
              unlocked = progress >= 3;
              break;
            case 11: // Comunicador
              progress = stats?.posts_commented || 0;
              unlocked = progress >= 25;
              break;
            case 13: // Engajador
              progress = stats?.content_shared || 0;
              unlocked = progress >= 10;
              break;
          }

          return {
            ...achievement,
            unlocked: unlocked || !!unlockedData,
            progress,
            date: unlockedData?.unlocked_at ? new Date(unlockedData.unlocked_at).toLocaleDateString('pt-BR') : undefined
          };
        });

        setAchievements(processedAchievements);
      } catch (error) {
        console.error('Error fetching user achievements data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user?.id]);

  const totalPoints = userAchievements.reduce((sum, ua) => sum + ua.points_earned, 0);
  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const inProgressCount = achievements.filter(a => !a.unlocked).length;
  const completionPercentage = achievements.length > 0 ? Math.round((unlockedCount / achievements.length) * 100) : 0;

  return {
    achievements,
    userStats,
    totalPoints,
    unlockedCount,
    inProgressCount,
    completionPercentage,
    loading,
    refreshData: async () => {
      if (user?.id) {
        setLoading(true);
        try {
          // Fetch fresh data
          const [statsResponse, achievementsResponse] = await Promise.all([
            supabase
              .from('user_stats')
              .select('*')
              .eq('user_id', user.id)
              .single(),
            supabase
              .from('user_achievements')
              .select('*')
              .eq('user_id', user.id)
          ]);

          if (statsResponse.data) {
            setUserStats(statsResponse.data);
          }

          if (achievementsResponse.data) {
            setUserAchievements(achievementsResponse.data);
          }
        } catch (error) {
          console.error('Error refreshing achievements data:', error);
        } finally {
          setLoading(false);
        }
      }
    }
  };
}