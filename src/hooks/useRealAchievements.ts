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
    id: 15,
    name: "Guardião do Conhecimento Vivo",
    description: "Conclua 20 quizzes",
    category: "Aprendizado",
    points: 50,
    complexity: 'intermediate',
    target: 20,
    icon: "🌿",
    iconColor: "text-green-600"
  },
  {
    id: 16,
    name: "Fogo da Consciência",
    description: "Conclua 30 quizzes",
    category: "Aprendizado",
    points: 60,
    complexity: 'advanced',
    target: 30,
    icon: "🔥",
    iconColor: "text-orange-500"
  },
  {
    id: 17,
    name: "Vigilante da Lua",
    description: "Conclua 40 quizzes",
    category: "Aprendizado",
    points: 70,
    complexity: 'advanced',
    target: 40,
    icon: "🌙",
    iconColor: "text-purple-400"
  },
  {
    id: 18,
    name: "Raiz da Teia",
    description: "Conclua 50 quizzes",
    category: "Aprendizado",
    points: 80,
    complexity: 'advanced',
    target: 50,
    icon: "🕸️",
    iconColor: "text-gray-600"
  }
];

export function useRealAchievements(targetUserId?: string) {
  const { user } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [userAchievements, setUserAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = targetUserId || user?.id;
    if (!userId) return;

    const fetchUserData = async () => {
      try {
        console.log('Fetching user achievements data for user:', userId);
        
        // Buscar estatísticas do usuário
        const { data: stats, error: statsError } = await supabase
          .from('user_stats')
          .select('*')
          .eq('user_id', userId)
          .single();

        if (statsError && statsError.code !== 'PGRST116') {
          console.error('Error fetching user stats:', statsError);
        }

        // Buscar conquistas desbloqueadas do usuário
        const { data: unlockedAchievements, error: achievementsError } = await supabase
          .from('user_achievements')
          .select('*')
          .eq('user_id', userId);

        if (achievementsError) {
          console.error('Error fetching user achievements:', achievementsError);
        }

        console.log('User stats:', stats);
        console.log('Unlocked achievements:', unlockedAchievements);

        const defaultStats = {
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
        };

        setUserStats(stats || defaultStats);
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
            case 12: // Criador Visual
              progress = stats?.visual_posts_created || 0;
              unlocked = progress >= 5;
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
            case 15: // Guardião das Folhas
              progress = stats?.quizzes_completed || 0;
              unlocked = progress >= 20;
              break;
            case 16: // Sabedoria do Fogo
              progress = stats?.quizzes_completed || 0;
              unlocked = progress >= 30;
              break;
            case 17: // Guardião da Lua
              progress = stats?.quizzes_completed || 0;
              unlocked = progress >= 40;
              break;
            case 18: // Raiz Ancestral
              progress = stats?.quizzes_completed || 0;
              unlocked = progress >= 50;
              break;
          }

          // Considerar desbloqueada se está na tabela user_achievements OU se atingiu o critério
          const isUnlocked = !!unlockedData || unlocked;

          return {
            ...achievement,
            unlocked: isUnlocked,
            progress: Math.min(progress, achievement.target || progress),
            date: unlockedData?.unlocked_at ? new Date(unlockedData.unlocked_at).toLocaleDateString('pt-BR') : undefined
          };
        });

        console.log('Processed achievements:', processedAchievements);
        setAchievements(processedAchievements);
      } catch (error) {
        console.error('Error fetching user achievements data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user?.id, targetUserId]);

  // Calcular total de pontos baseado nas conquistas desbloqueadas
  const totalPoints = achievements
    .filter(achievement => achievement.unlocked)
    .reduce((sum, achievement) => sum + achievement.points, 0);

  console.log('Total points calculated:', totalPoints);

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
      const userId = targetUserId || user?.id;
      if (userId) {
        setLoading(true);
        try {
          console.log('Refreshing achievements data...');
          
          const [statsResponse, achievementsResponse] = await Promise.all([
            supabase
              .from('user_stats')
              .select('*')
              .eq('user_id', userId)
              .single(),
            supabase
              .from('user_achievements')
              .select('*')
              .eq('user_id', userId)
          ]);

          if (statsResponse.data) {
            setUserStats(statsResponse.data);
          }

          if (achievementsResponse.data) {
            setUserAchievements(achievementsResponse.data);
          }

          // Re-processar conquistas após atualizar dados
          const processedAchievements = achievementsData.map(achievement => {
            const unlockedData = achievementsResponse.data?.find(ua => ua.achievement_id === achievement.id);
            
            let progress = 0;
            let unlocked = false;

            // ... keep existing code (achievement progress calculation logic)
            switch (achievement.id) {
              case 1:
                progress = statsResponse.data?.posts_created || 0;
                unlocked = progress >= 1;
                break;
              case 2:
                progress = statsResponse.data?.posts_commented || 0;
                unlocked = progress >= 10;
                break;
              case 3:
                progress = statsResponse.data?.likes_received || 0;
                unlocked = progress >= 50;
                break;
              case 12:
                progress = statsResponse.data?.visual_posts_created || 0;
                unlocked = progress >= 5;
                break;
              case 8:
                progress = statsResponse.data?.quizzes_completed || 0;
                unlocked = progress >= 1;
                break;
              case 9:
                progress = statsResponse.data?.quizzes_completed || 0;
                unlocked = progress >= 10;
                break;
              case 10:
                progress = statsResponse.data?.hard_quizzes_completed || 0;
                unlocked = progress >= 3;
                break;
              case 11:
                progress = statsResponse.data?.posts_commented || 0;
                unlocked = progress >= 25;
                break;
              case 15:
                progress = statsResponse.data?.quizzes_completed || 0;
                unlocked = progress >= 20;
                break;
              case 16:
                progress = statsResponse.data?.quizzes_completed || 0;
                unlocked = progress >= 30;
                break;
              case 17:
                progress = statsResponse.data?.quizzes_completed || 0;
                unlocked = progress >= 40;
                break;
              case 18:
                progress = statsResponse.data?.quizzes_completed || 0;
                unlocked = progress >= 50;
                break;
            }

            const isUnlocked = !!unlockedData || unlocked;

            return {
              ...achievement,
              unlocked: isUnlocked,
              progress: Math.min(progress, achievement.target || progress),
              date: unlockedData?.unlocked_at ? new Date(unlockedData.unlocked_at).toLocaleDateString('pt-BR') : undefined
            };
          });

          setAchievements(processedAchievements);
          console.log('Data refreshed successfully');
        } catch (error) {
          console.error('Error refreshing achievements data:', error);
        } finally {
          setLoading(false);
        }
      }
    }
  };
}
