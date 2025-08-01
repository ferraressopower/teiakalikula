import { Trophy, Star, Award, Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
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

  const renderIcon = (iconEmoji: string, iconColor: string) => {
    return (
      <div className={`text-2xl ${iconColor} flex items-center justify-center w-8 h-8`}>
        {iconEmoji}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 lg:ml-64">
            <div className="container mx-auto px-4 py-6 max-w-6xl">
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
        
        <main className="flex-1 lg:ml-64">
          <div className="container mx-auto px-4 py-6 max-w-6xl">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                <Trophy className="h-8 w-8 text-yellow-500" />
                Minhas Conquistas
              </h1>
              <p className="text-muted-foreground mt-2">
                Acompanhe seu progresso e celebre suas conquistas na comunidade
              </p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-500">{unlockedCount}</div>
                  <div className="text-sm text-muted-foreground">Conquistas Desbloqueadas</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-blue-500">{inProgressCount}</div>
                  <div className="text-sm text-muted-foreground">Em Progresso</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-500">{completionPercentage}%</div>
                  <div className="text-sm text-muted-foreground">Completude</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-purple-500">{totalPoints}</div>
                  <div className="text-sm text-muted-foreground">Pontos Totais</div>
                </CardContent>
              </Card>
            </div>

            {/* Unlocked Achievements */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <Star className="h-5 w-5 text-yellow-500" />
                Conquistas Desbloqueadas ({unlockedCount})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {unlockedAchievements.map((achievement) => (
                  <Card key={achievement.id} className="relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent" />
                    <CardContent className="p-4 relative">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0">
                          {renderIcon(achievement.icon, achievement.iconColor)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-foreground">{achievement.name}</h3>
                            <Badge variant="secondary" className="text-xs">
                              {achievement.category}
                            </Badge>
                            <Badge variant="outline" className="text-xs ml-1">
                              +{achievement.points} pts
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{achievement.description}</p>
                          <p className="text-xs text-yellow-600 dark:text-yellow-400 font-medium">
                            Desbloqueado em {achievement.date}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* In Progress Achievements */}
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-500" />
                Em Progresso ({inProgressCount})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {inProgressAchievements.map((achievement) => (
                  <Card key={achievement.id} className="relative overflow-hidden opacity-80">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 grayscale">
                          {renderIcon(achievement.icon, achievement.iconColor)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-foreground">{achievement.name}</h3>
                            <Badge variant="outline" className="text-xs">
                              {achievement.category}
                            </Badge>
                            <Badge variant="outline" className="text-xs ml-1">
                              +{achievement.points} pts
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{achievement.description}</p>
                          
                          {achievement.progress !== undefined && achievement.target && (
                            <div className="space-y-2">
                              <div className="flex justify-between text-xs">
                                <span className="text-muted-foreground">Progresso</span>
                                <span className="text-foreground font-medium">
                                  {achievement.progress}/{achievement.target}
                                </span>
                              </div>
                              <Progress 
                                value={(achievement.progress / achievement.target) * 100} 
                                className="h-2"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}