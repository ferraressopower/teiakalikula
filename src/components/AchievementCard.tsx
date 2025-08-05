import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Achievement } from "@/hooks/useRealAchievements";

interface AchievementCardProps {
  achievement: Achievement;
  isUnlocked?: boolean;
}

export function AchievementCard({ achievement, isUnlocked = false }: AchievementCardProps) {
  const renderIcon = (iconEmoji: string, iconColor: string) => {
    return (
      <div className={`text-xl sm:text-2xl ${iconColor} flex items-center justify-center w-8 h-8 flex-shrink-0`}>
        {iconEmoji}
      </div>
    );
  };

  return (
    <Card className={`relative overflow-hidden w-full ${isUnlocked ? '' : 'opacity-80'}`}>
      {isUnlocked && (
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent" />
      )}
      <CardContent className="p-3 sm:p-4 relative">
        <div className="flex items-start gap-2 sm:gap-3">
          <div className={isUnlocked ? '' : 'grayscale'}>
            {renderIcon(achievement.icon, achievement.iconColor)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-1">
              <h3 className="font-semibold text-foreground text-sm sm:text-base truncate">
                {achievement.name}
              </h3>
              <div className="flex flex-wrap gap-1">
                <Badge variant="secondary" className="text-xs">
                  {achievement.category}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  +{achievement.points} pts
                </Badge>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mb-2 leading-relaxed">
              {achievement.description}
            </p>
            
            {isUnlocked ? (
              <p className="text-xs text-yellow-600 dark:text-yellow-400 font-medium">
                Desbloqueado em {achievement.date}
              </p>
            ) : (
              achievement.progress !== undefined && achievement.target && (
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
              )
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}