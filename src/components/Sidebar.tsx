import { Home, Users, Hash, Zap, Trophy, Bookmark, Plus, Crown, Star, Shield, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLocation, Link } from "react-router-dom";
import { useGroups } from "@/contexts/GroupContext";
import { useFavorites } from "@/hooks/useFavorites";
import { useGroupNotifications } from "@/hooks/useGroupNotifications";
import { useRealUserLevel } from "@/hooks/useRealUserLevel";
import { useRealRanking } from "@/hooks/useRealRanking";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMemo, useEffect } from "react";

const navigationItems = [
  { icon: Home, label: "Início", path: "/" },
  { icon: Users, label: "Grupos", path: "/groups" },
  { icon: Hash, label: "Trending", path: "/trending" },
  { icon: Zap, label: "Atividade", path: "/activity" },
  { icon: Brain, label: "Aprendizado", path: "/learning" },
  { icon: Trophy, label: "Ranking", path: "/ranking" },
  { icon: Bookmark, label: "Salvos", path: "/saved" },
];

export function Sidebar() {
  const location = useLocation();
  const { groups } = useGroups();
  const { isFavorite } = useFavorites();
  const { hasUnreadPosts, markGroupAsRead } = useGroupNotifications();
  const userLevel = useRealUserLevel();
  const { ranking, loading: rankingLoading, hasUsers } = useRealRanking();

  // Marcar grupo como lido quando navegado
  useEffect(() => {
    const currentPath = location.pathname;
    const groupMatch = currentPath.match(/^\/groups\/(\d+)$/);
    
    if (groupMatch) {
      const groupId = parseInt(groupMatch[1]);
      markGroupAsRead(groupId);
    } else if (currentPath === '/') {
      // Marcar feed geral como lido na página inicial
      markGroupAsRead(null);
    }
  }, [location.pathname, markGroupAsRead]);

  // Processar grupos do contexto para o formato do sidebar, ordenando favoritos primeiro
  const sidebarGroups = useMemo(() => {
    // Primeiro, processar todos os grupos
    const allProcessedGroups = groups.map(group => ({
      id: group.id,
      name: group.name,
      members: group.members,
      level: group.isPrivate ? "premium" : "basic",
      new: group.id === 5 || group.id === 1, // Manter alguns como "novo"
      isFavorite: isFavorite(group.id),
      isJoined: group.isJoined
    }));

    // Separar favoritos e não favoritos
    const favoriteGroups = allProcessedGroups.filter(group => group.isFavorite);
    const joinedNonFavorites = allProcessedGroups.filter(group => group.isJoined && !group.isFavorite);
    const otherGroups = allProcessedGroups.filter(group => !group.isJoined && !group.isFavorite);

    // Combinar: favoritos primeiro, depois grupos que o usuário é membro, depois outros
    let finalGroups = [...favoriteGroups, ...joinedNonFavorites, ...otherGroups];

    // Garantir pelo menos 4 grupos para manter o equilíbrio visual
    if (finalGroups.length < 4) {
      finalGroups = finalGroups.slice(0, 4);
    } else {
      // Limitar a um número razoável para não sobrecarregar o sidebar
      finalGroups = finalGroups.slice(0, 6);
    }

    return finalGroups;
  }, [groups, isFavorite]);
  
  return (
    <aside className="w-64 h-screen bg-card border-r border-border flex flex-col">
      {/* Navigation */}
      <div className="p-4">
        <div className="space-y-1">
          {navigationItems.map((item) => (
            <Button
              key={item.label}
              variant={location.pathname === item.path ? "gaming" : "ghost"}
              className="w-full justify-start h-11"
              asChild
            >
              <Link to={item.path}>
                <item.icon className="h-5 w-5 mr-3" />
                <span className="flex-1 text-left">{item.label}</span>
              </Link>
            </Button>
          ))}
        </div>
      </div>

      {/* Groups Section */}
      <div className="flex-1 px-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-muted-foreground">GRUPOS</h3>
          <Button size="icon" variant="ghost" className="h-6 w-6">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="relative h-32 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="space-y-2 pr-2">
              {sidebarGroups.map((group) => (
                <Button
                  key={group.id}
                  variant="ghost"
                  className="w-full justify-start h-auto p-3 hover:bg-gaming-surface hover:border-gaming-neon-blue/30 transition-all duration-300 border border-border/30"
                  asChild
                >
                  <Link to={`/groups/${group.id}`}>
                    <div className="flex items-center w-full">
                      <div className="flex-1 text-left">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium truncate">{group.name}</span>
                          {hasUnreadPosts(group.id) && (
                            <div className="h-2 w-2 bg-gaming-neon-blue rounded-full animate-pulse flex-shrink-0" />
                          )}
                          {group.isFavorite && (
                            <Star className="h-3 w-3 text-yellow-400 fill-current flex-shrink-0" />
                          )}
                          {group.level === "vip" && (
                            <Crown className="h-3 w-3 text-gaming-neon-purple flex-shrink-0" />
                          )}
                          {group.new && (
                            <Badge className="text-xs px-1 py-0 bg-gaming-neon-green text-gaming-dark flex-shrink-0">
                              NOVO
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {group.members.toLocaleString()} membros
                        </p>
                      </div>
                    </div>
                  </Link>
                </Button>
              ))}
            </div>
          </ScrollArea>
          
          {/* Degradê inferior para indicar mais conteúdo */}
          <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-card to-transparent pointer-events-none" />
        </div>
      </div>

      {/* User Level & Progress */}
      <div className="p-4">
        <div className="bg-gradient-gaming rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4 text-gaming-neon-blue" />
              <span className="text-sm font-medium">Nível {userLevel.currentLevel}</span>
            </div>
          </div>
          <div className="w-full bg-gaming-dark rounded-full h-2">
            <div 
              className="bg-gradient-neon h-2 rounded-full transition-all duration-300" 
              style={{ width: `${userLevel.progressPercentage}%` }}
            ></div>
          </div>
          <p className="text-xs text-muted-foreground">
            {userLevel.currentXP}/{userLevel.currentXP + userLevel.xpForNextLevel} XP para próximo nível
          </p>
        </div>
      </div>

      {/* Ranking - Top 3 Players */}
      <div className="px-4 pb-4">
        <Card className="bg-gaming-surface border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center">
              <Trophy className="h-4 w-4 mr-2 text-gaming-neon-gold" />
              Ranking
            </CardTitle>
          </CardHeader>
          <CardContent>
            {rankingLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-2 rounded-lg border border-border/50">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-muted animate-pulse" />
                      <div className="w-6 h-6 rounded-full bg-muted animate-pulse" />
                      <div className="flex-1">
                        <div className="h-3 bg-muted rounded animate-pulse mb-1" />
                        <div className="h-2 bg-muted rounded w-16 animate-pulse" />
                      </div>
                      <div className="w-8 h-6 bg-muted rounded animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : !hasUsers ? (
              <div className="text-center py-4 text-muted-foreground">
                <Trophy className="h-6 w-6 mx-auto mb-2 opacity-50" />
                <p className="text-xs">O ranking será exibido assim que os membros começarem a desbloquear conquistas.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {ranking.slice(0, 3).map((player) => (
                  <div key={player.position} className="p-2 rounded-lg border border-border/50 hover:border-primary/50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                        player.position === 1 
                          ? "bg-gaming-neon-gold text-gaming-dark" 
                          : player.position === 2 
                          ? "bg-gray-400 text-gaming-dark"
                          : "bg-amber-600 text-gaming-dark"
                      }`}>
                        {player.position}
                      </div>
                      
                      <Avatar className="h-6 w-6 border border-gaming-accent">
                        {player.avatar_url ? (
                          <AvatarImage src={player.avatar_url} alt={player.display_name} />
                        ) : (
                          <AvatarFallback className="bg-gradient-gaming text-white text-xs font-semibold">
                            {player.display_name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        )}
                      </Avatar>
                      
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-medium truncate block">{player.display_name}</span>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">
                            Nv. {player.level}
                          </span>
                          <span className="text-xs font-semibold text-gaming-neon-blue">
                            {player.total_points}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </aside>
  );
}