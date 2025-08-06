
import { Trophy, Star, Target } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { AchievementCard } from "@/components/AchievementCard";
import { useRealAchievements } from "@/hooks/useRealAchievements";
import { useIsMobile } from "@/hooks/use-mobile";

export default function Achievements() {
  const { 
    achievements, 
    unlockedCount, 
    inProgressCount, 
    completionPercentage,
    totalPoints,
    loading
  } = useRealAchievements();
  const isMobile = useIsMobile();

  const unlockedAchievements = achievements.filter(a => a.unlocked);
  const inProgressAchievements = achievements.filter(a => !a.unlocked);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 lg:ml-64 px-4 py-6">
            <div className="container mx-auto max-w-6xl">
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 lg:ml-64 min-w-0">
          <div className="px-3 sm:px-4 lg:px-6 py-4 sm:py-6">
            <div className="max-w-full lg:max-w-6xl mx-auto">
              {/* Title Section */}
              <div className="mb-4 sm:mb-6 text-center lg:text-left">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground flex items-center justify-center lg:justify-start gap-2 mb-2">
                  <Trophy className="h-6 w-6 lg:h-8 lg:w-8 text-yellow-500 flex-shrink-0" />
                  Minhas Conquistas
                </h1>
                <p className="text-muted-foreground text-sm lg:text-base">
                  Acompanhe seu progresso e celebre suas conquistas na comunidade
                </p>
              </div>

              {/* Stats Overview */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-6 lg:mb-8">
                <Card>
                  <CardContent className="p-3 lg:p-4 text-center">
                    <div className="text-lg lg:text-2xl font-bold text-yellow-500">{unlockedCount}</div>
                    <div className="text-xs lg:text-sm text-muted-foreground">Conquistas Desbloqueadas</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3 lg:p-4 text-center">
                    <div className="text-lg lg:text-2xl font-bold text-blue-500">{inProgressCount}</div>
                    <div className="text-xs lg:text-sm text-muted-foreground">Em Progresso</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3 lg:p-4 text-center">
                    <div className="text-lg lg:text-2xl font-bold text-green-500">{completionPercentage}%</div>
                    <div className="text-xs lg:text-sm text-muted-foreground">Completude</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3 lg:p-4 text-center">
                    <div className="text-lg lg:text-2xl font-bold text-purple-500">{totalPoints}</div>
                    <div className="text-xs lg:text-sm text-muted-foreground">Pontos Totais</div>
                  </CardContent>
                </Card>
              </div>

              {/* Unlocked Achievements */}
              <div className="mb-6 lg:mb-8">
                <h2 className="text-lg lg:text-xl font-semibold text-foreground mb-4 flex items-center justify-center lg:justify-start gap-2">
                  <Star className="h-5 w-5 text-yellow-500 flex-shrink-0" />
                  Conquistas Desbloqueadas ({unlockedCount})
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {unlockedAchievements.map((achievement) => (
                    <AchievementCard 
                      key={achievement.id} 
                      achievement={achievement} 
                      isUnlocked={true}
                    />
                  ))}
                </div>
                {unlockedAchievements.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Nenhuma conquista desbloqueada ainda. Continue participando!</p>
                  </div>
                )}
              </div>

              {/* In Progress Achievements */}
              <div className="mb-4">
                <h2 className="text-lg lg:text-xl font-semibold text-foreground mb-4 flex items-center justify-center lg:justify-start gap-2">
                  <Target className="h-5 w-5 text-blue-500 flex-shrink-0" />
                  Em Progresso ({inProgressCount})
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {inProgressAchievements.map((achievement) => (
                    <AchievementCard 
                      key={achievement.id} 
                      achievement={achievement} 
                      isUnlocked={false}
                    />
                  ))}
                </div>
                {inProgressAchievements.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Todas as conquistas foram desbloqueadas! 🎉</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
