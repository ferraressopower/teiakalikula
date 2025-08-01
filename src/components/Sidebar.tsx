import { Home, Users, Hash, Zap, Trophy, Bookmark, Plus, Crown, Star, Shield, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLocation, Link } from "react-router-dom";
import { useGroups } from "@/contexts/GroupContext";
import { useFavorites } from "@/hooks/useFavorites";
import { useGroupNotifications } from "@/hooks/useGroupNotifications";
import { useRealUserLevel } from "@/hooks/useRealUserLevel";
import { useMemo, useEffect } from "react";

const navigationItems = [
  { icon: Home, label: "Início", path: "/", count: null },
  { icon: Users, label: "Grupos", path: "/groups", count: 12 },
  { icon: Hash, label: "Trending", path: "/trending", count: 24 },
  { icon: Zap, label: "Atividade", path: "/activity", count: 5 },
  { icon: Brain, label: "Aprendizado", path: "/learning", count: 3 },
  { icon: Trophy, label: "Ranking", path: "/ranking", count: null },
  { icon: Bookmark, label: "Salvos", path: "/saved", count: 8 },
];

export function Sidebar() {
  const location = useLocation();
  const { groups } = useGroups();
  const { isFavorite } = useFavorites();
  const { hasUnreadPosts, markGroupAsRead } = useGroupNotifications();
  const userLevel = useRealUserLevel();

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
                {item.count && (
                  <Badge variant="secondary" className="ml-auto">
                    {item.count}
                  </Badge>
                )}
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
            <Badge className="bg-gaming-neon-purple/20 text-gaming-neon-purple">
              {userLevel.levelTitle}
            </Badge>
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
    </aside>
  );
}