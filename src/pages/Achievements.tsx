
import { Trophy, Star, Award, Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { AchievementCard } from "@/components/AchievementCard";
import { useRealAchievements } from "@/hooks/useRealAchievements";

export default function Achievements() {
  const { 
    achievements, 
    unlockedCount, 
    inProgressCount, 
    completionPercentage,
    totalPoints,
    loading
  } = useRealAchievements();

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
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Header />
      
      <div className="flex w-full">
        <Sidebar />
        
        <main className="flex-1 lg:ml-64 w-full min-w-0 px-4 sm:px-6 py-4 sm:py-6">
          <div className="w-full max-w-none lg:max-w-6xl mx-auto">
            <div className="mb-4 sm:mb-6">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-2 flex-wrap">
                <Trophy className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-yellow-500 flex-shrink-0" />
                <span className="break-words">Minhas Conquistas</span>
              </h1>
              <p className="text-muted-foreground mt-2 text-xs sm:text-sm lg:text-base leading-relaxed">
                Acompanhe seu progresso e celebre suas conquistas na comunidade
              </p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-4 mb-4 sm:mb-6 lg:mb-8">
              <Card className="min-w-0">
                <CardContent className="p-2 sm:p-3 lg:p-4 text-center">
                  <div className="text-base sm:text-lg lg:text-2xl font-bold text-yellow-500 truncate">{unlockedCount}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground leading-tight">Conquistas Desbloqueadas</div>
                </CardContent>
              </Card>
              <Card className="min-w-0">
                <CardContent className="p-2 sm:p-3 lg:p-4 text-center">
                  <div className="text-base sm:text-lg lg:text-2xl font-bold text-blue-500 truncate">{inProgressCount}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground leading-tight">Em Progresso</div>
                </CardContent>
              </Card>
              <Card className="min-w-0">
                <CardContent className="p-2 sm:p-3 lg:p-4 text-center">
                  <div className="text-base sm:text-lg lg:text-2xl font-bold text-green-500 truncate">{completionPercentage}%</div>
                  <div className="text-xs sm:text-sm text-muted-foreground leading-tight">Completude</div>
                </CardContent>
              </Card>
              <Card className="min-w-0">
                <CardContent className="p-2 sm:p-3 lg:p-4 text-center">
                  <div className="text-base sm:text-lg lg:text-2xl font-bold text-purple-500 truncate">{totalPoints}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground leading-tight">Pontos Totais</div>
                </CardContent>
              </Card>
            </div>

            {/* Unlocked Achievements */}
            <div className="mb-4 sm:mb-6 lg:mb-8">
              <h2 className="text-base sm:text-lg lg:text-xl font-semibold text-foreground mb-3 lg:mb-4 flex items-center gap-2 flex-wrap">
                <Star className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500 flex-shrink-0" />
                <span className="break-words">Conquistas Desbloqueadas ({unlockedCount})</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 lg:gap-4">
                {unlockedAchievements.map((achievement) => (
                  <AchievementCard 
                    key={achievement.id} 
                    achievement={achievement} 
                    isUnlocked={true}
                  />
                ))}
              </div>
              {unlockedAchievements.length === 0 && (
                <div className="text-center py-6 sm:py-8">
                  <p className="text-muted-foreground text-sm sm:text-base">Nenhuma conquista desbloqueada ainda. Continue participando!</p>
                </div>
              )}
            </div>

            {/* In Progress Achievements */}
            <div className="mb-4">
              <h2 className="text-base sm:text-lg lg:text-xl font-semibold text-foreground mb-3 lg:mb-4 flex items-center gap-2 flex-wrap">
                <Target className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500 flex-shrink-0" />
                <span className="break-words">Em Progresso ({inProgressCount})</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 lg:gap-4">
                {inProgressAchievements.map((achievement) => (
                  <AchievementCard 
                    key={achievement.id} 
                    achievement={achievement} 
                    isUnlocked={false}
                  />
                ))}
              </div>
              {inProgressAchievements.length === 0 && (
                <div className="text-center py-6 sm:py-8">
                  <p className="text-muted-foreground text-sm sm:text-base">Todas as conquistas foram desbloqueadas! 🎉</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
