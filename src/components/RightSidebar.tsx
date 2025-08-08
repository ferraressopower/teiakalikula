
import { useAuth } from "@/contexts/AuthContext";
import { useRealUserLevel } from "@/hooks/useRealUserLevel";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useOnlineUsers } from "@/hooks/useOnlineUsers";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  Trophy,
  Target,
  Zap
} from "lucide-react";

export function RightSidebar() {
  const { user } = useAuth();
  const { currentLevel, currentXP, xpForNextLevel, totalXP, progressPercentage, levelTitle, loading: levelLoading } = useRealUserLevel();
  const { userProfile } = useUserProfile();
  const { onlineUsers } = useOnlineUsers();

  if (!user) return null;

  const displayName = userProfile?.display_name || user.email?.split('@')[0] || "Usuário";

  return (
    <div className="w-80 bg-card border-l border-border p-6 space-y-6 overflow-y-auto">
      {/* User Level Progress */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12 border-2 border-gaming-accent">
            {userProfile?.avatar_url ? (
              <AvatarImage src={userProfile.avatar_url} alt={displayName} />
            ) : (
              <AvatarFallback className="bg-gradient-gaming text-white font-semibold">
                {displayName.charAt(0).toUpperCase()}
              </AvatarFallback>
            )}
          </Avatar>
          <div className="flex-1">
            <h3 className="font-semibold text-foreground">{displayName}</h3>
            <Badge variant="outline" className="text-xs">
              {levelTitle} - Nível {currentLevel}
            </Badge>
          </div>
        </div>

        {!levelLoading && (
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">
                {currentLevel >= 20 ? "Nível Máximo" : `${currentXP}/${currentXP + xpForNextLevel} XP`}
              </span>
              <span className="text-gaming-neon-blue font-medium">
                {totalXP} XP Total
              </span>
            </div>
            <Progress 
              value={currentLevel >= 20 ? 100 : progressPercentage} 
              className="h-2 bg-gaming-dark"
            />
            {currentLevel < 20 && (
              <p className="text-xs text-muted-foreground">
                Faltam {xpForNextLevel} XP para o nível {currentLevel + 1}
              </p>
            )}
            {currentLevel >= 20 && (
              <p className="text-xs text-gaming-neon-gold">
                🏆 Você alcançou o nível máximo!
              </p>
            )}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <Trophy className="h-4 w-4" />
          <span className="text-xs">Conquistas</span>
        </Button>
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <Target className="h-4 w-4" />
          <span className="text-xs">Quizzes</span>
        </Button>
      </div>

      {/* Online Users */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-gaming-neon-green" />
          <h4 className="font-semibold">Online ({onlineUsers.length})</h4>
        </div>
        
        <div className="space-y-3 max-h-48 overflow-y-auto">
          {onlineUsers.slice(0, 8).map((onlineUser) => (
            <div key={onlineUser.id} className="flex items-center gap-3">
              <div className="relative">
                <Avatar className="h-8 w-8">
                  {onlineUser.avatar_url ? (
                    <AvatarImage src={onlineUser.avatar_url} alt={onlineUser.display_name} />
                  ) : (
                    <AvatarFallback className="bg-gradient-gaming text-white text-xs">
                      {onlineUser.display_name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  )}
                </Avatar>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-gaming-neon-green rounded-full border-2 border-card" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {onlineUser.display_name}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Gaming Stats */}
      <div className="space-y-3 p-4 bg-gaming-surface rounded-lg border border-gaming-accent">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-gaming-neon-blue" />
          <span className="text-sm font-medium">Status Gamer</span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="space-y-1">
            <div className="text-lg font-bold text-gaming-neon-blue">{totalXP}</div>
            <div className="text-xs text-muted-foreground">XP Total</div>
          </div>
          <div className="space-y-1">
            <div className="text-lg font-bold text-gaming-neon-purple">{currentLevel}</div>
            <div className="text-xs text-muted-foreground">Nível</div>
          </div>
        </div>
      </div>
    </div>
  );
}
