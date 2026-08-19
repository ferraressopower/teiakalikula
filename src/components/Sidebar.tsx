import { Home, Users, Hash, Zap, Trophy, Bookmark, Plus, Crown, Star, Shield, Brain, MapPin, Play, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { useLocation, Link } from "react-router-dom";
import { useGroups } from "@/contexts/GroupContext";
import { useFavorites } from "@/hooks/useFavorites";
import { useGroupNotifications } from "@/hooks/useGroupNotifications";
import { useRealUserLevel } from "@/hooks/useRealUserLevel";
import { useRealRanking } from "@/hooks/useRealRanking";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMemo, useEffect } from "react";
import { useSubscription } from "@/hooks/useSubscription";
import { usePlatformSettings } from "@/hooks/usePlatformSettings";
import { useUserPermissions } from "@/hooks/useUserPermissions";
import { AccessRestrictionMessage } from "@/components/AccessRestrictionMessage";
import { toast } from "sonner";
const navigationItems: {
  icon: any;
  label: string;
  path: string;
  settingKey?: string;
}[] = [{
  icon: Home,
  label: "Comunidade",
  path: "/"
}, {
  icon: Play,
  label: "Área de Membros",
  path: "/member-area",
  settingKey: "feature_menu_member_area"
}, {
  icon: Users,
  label: "Espaços",
  path: "/groups",
  settingKey: "feature_menu_groups"
}, {
  icon: Hash,
  label: "Trending",
  path: "/trending",
  settingKey: "feature_menu_trending"
}, {
  icon: Zap,
  label: "Atividade",
  path: "/activity",
  settingKey: "feature_menu_activity"
}, {
  icon: Brain,
  label: "Aprendizado",
  path: "/learning",
  settingKey: "feature_menu_learning"
}, {
  icon: MapPin,
  label: "Mapa de Trocas",
  path: "/herb-trade-map",
  settingKey: "feature_herb_trade_map"
}, {
  icon: Sprout,
  label: "Minha Horta",
  path: "/minha-horta",
  settingKey: "feature_menu_garden"
}, {
  icon: Trophy,
  label: "Ranking",
  path: "/ranking",
  settingKey: "feature_menu_ranking"
}, {
  icon: Bookmark,
  label: "Salvos",
  path: "/saved",
  settingKey: "feature_menu_saved"
}];
export function Sidebar() {
  const location = useLocation();
  const {
    groups
  } = useGroups();
  const {
    isFavorite
  } = useFavorites();
  const {
    hasUnreadPosts,
    markGroupAsRead
  } = useGroupNotifications();
  const userLevel = useRealUserLevel();
  const {
    ranking,
    loading: rankingLoading,
    hasUsers
  } = useRealRanking();
  const { canAccessFeature, loading: subscriptionLoading } = useSubscription();
  const { isFeatureEnabled, updateSetting, loading: platformLoading } = usePlatformSettings();
  const { permissions } = useUserPermissions();

  // Filtrar itens de navegação baseado nas configurações da plataforma
  // Para admins: sempre mostrar o Mapa de Trocas (para poder toggle)
  // Para usuários comuns: só mostrar se estiver habilitado
  const visibleNavigationItems = useMemo(() => {
    return navigationItems.filter(item => {
      if (item.path === '/herb-trade-map') {
        // Admin sempre vê para poder ativar/desativar
        if (permissions.isAdmin) return true;
        // Usuário comum só vê se estiver ativado
        return isFeatureEnabled('feature_herb_trade_map');
      }
      return true;
    });
  }, [isFeatureEnabled, permissions.isAdmin]);

  // Marcar espaço como lido quando navegado
  useEffect(() => {
    const currentPath = location.pathname;
    const groupMatch = currentPath.match(/^\/groups\/(\d+)$/);
    if (groupMatch) {
      const groupId = parseInt(groupMatch[1]);
      markGroupAsRead(groupId.toString());
    } else if (currentPath === '/') {
      // Marcar feed geral como lido na página inicial
      markGroupAsRead(null);
    }
  }, [location.pathname, markGroupAsRead]);

  // Processar espaços do contexto para o formato do sidebar, ordenando favoritos primeiro
  const sidebarGroups = useMemo(() => {
    // Primeiro, processar todos os espaços
    const allProcessedGroups = groups.map(group => ({
      id: group.id,
      name: group.name,
      members: group.members,
      level: group.isPrivate ? "premium" : "basic",
      new: group.id === "5" || group.id === "1",
      // Manter alguns como "novo"
      isFavorite: isFavorite(parseInt(group.id)),
      isJoined: group.isJoined
    }));

    // Separar favoritos e não favoritos
    const favoriteGroups = allProcessedGroups.filter(group => group.isFavorite);
    const joinedNonFavorites = allProcessedGroups.filter(group => group.isJoined && !group.isFavorite);
    const otherGroups = allProcessedGroups.filter(group => !group.isJoined && !group.isFavorite);

    // Combinar: favoritos primeiro, depois espaços que o usuário é membro, depois outros
    let finalGroups = [...favoriteGroups, ...joinedNonFavorites, ...otherGroups];

    // Garantir pelo menos 4 espaços para manter o equilíbrio visual
    if (finalGroups.length < 4) {
      finalGroups = finalGroups.slice(0, 4);
    } else {
      // Limitar a um número razoável para não sobrecarregar o sidebar
      finalGroups = finalGroups.slice(0, 6);
    }
    return finalGroups;
  }, [groups, isFavorite]);
  return <aside className="w-64 h-screen bg-card border-r border-border flex flex-col">
      {/* Navigation */}
      <div className="p-4">
        <div className="space-y-1">
          {visibleNavigationItems.map(item => {
            // Verificar se o usuário pode acessar Espaços e Aprendizado
            // Se ainda está carregando a assinatura, permitir acesso para evitar flash visual
            const isRestrictedItem = !subscriptionLoading && 
                                   ((item.path === '/groups' && !canAccessFeature('spaces')) || 
                                    (item.path === '/learning' && !canAccessFeature('spaces')));
            
            if (isRestrictedItem) {
              return (
                <Button 
                  key={item.label} 
                  variant="ghost" 
                  className="w-full justify-start h-11 opacity-50 cursor-not-allowed" 
                  disabled
                >
                  <item.icon className="h-5 w-5 mr-3" />
                  <span className="flex-1 text-left">{item.label}</span>
                  <Crown className="h-4 w-4 text-primary" />
                </Button>
              );
            }
            
            const isHerbTradeMap = item.path === '/herb-trade-map';
            const herbTradeEnabled = isFeatureEnabled('feature_herb_trade_map');
            
            return (
              <div key={item.label} className="flex items-center gap-1">
                <Button 
                  variant={location.pathname === item.path ? "gaming" : "ghost"} 
                  className={`flex-1 justify-start h-11 ${
                    location.pathname === item.path 
                      ? "bg-primary/20 border-primary text-primary" 
                      : "hover:bg-primary/10 hover:text-primary"
                  } ${isHerbTradeMap && !herbTradeEnabled ? 'opacity-50' : ''}`}
                  asChild
                >
                  <Link to={item.path}>
                    <item.icon className="h-5 w-5 mr-3" />
                    <span className="flex-1 text-left">{item.label}</span>
                  </Link>
                </Button>
                
                {/* Toggle discreto para admin no Mapa de Trocas */}
                {isHerbTradeMap && permissions.isAdmin && (
                  <Switch
                    checked={herbTradeEnabled}
                    onCheckedChange={async (checked) => {
                      const success = await updateSetting('feature_herb_trade_map', { enabled: checked });
                      if (success) {
                        toast.success(checked ? 'Mapa de Trocas ativado' : 'Mapa de Trocas desativado');
                      }
                    }}
                    className="scale-75"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Groups Section */}
      <div className="px-4 mb-2">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-muted-foreground">ESPAÇOS DA COMUNIDADE</h3>
        </div>

        {(subscriptionLoading || canAccessFeature('spaces')) ? (
          <div className="relative h-32 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="space-y-2 pr-2">
                {sidebarGroups.map(group => <Button key={group.id} variant="ghost" className="w-full justify-start h-auto p-3 hover:bg-primary/10 hover:border-primary/50 transition-all duration-300 border border-primary/20" asChild>
                    <Link to={group.isJoined ? `/groups/${group.id}` : '/groups'}>
                      <div className="flex items-center w-full">
                        <div className="flex-1 text-left">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium truncate">{group.name}</span>
                            {hasUnreadPosts(group.id) && <div className="h-2 w-2 bg-gaming-neon-blue rounded-full animate-pulse flex-shrink-0" />}
                            {group.isFavorite && <Star className="h-3 w-3 text-yellow-400 fill-current flex-shrink-0" />}
                            {group.level === "vip" && <Crown className="h-3 w-3 text-gaming-neon-purple flex-shrink-0" />}
                            {group.new}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">
                            {group.members.toLocaleString()} membros
                          </p>
                        </div>
                      </div>
                    </Link>
                  </Button>)}
              </div>
            </ScrollArea>

            {/* Degradê inferior para indicar mais conteúdo */}
            <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-card to-transparent pointer-events-none" />
          </div>
        ) : (
          <div className="text-center py-4 px-2">
            <Crown className="h-8 w-8 text-primary mx-auto mb-2 opacity-50" />
            <p className="text-xs text-muted-foreground mb-2">Espaços exclusivos para membros Pro</p>
            <Button size="sm" variant="outline" className="text-xs" asChild>
              <Link to="/groups">
                Ver Planos
              </Link>
            </Button>
          </div>
        )}
      </div>

      {/* REMOVIDO: espaçador que empurrava a barra para baixo */}
      {/* (antes: <div className="flex-1 min-h-4" />) */}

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
            <div className="bg-gradient-neon h-2 rounded-full transition-all duration-300" style={{
            width: `${userLevel.progressPercentage}%`
          }} />
          </div>
          <p className="text-xs text-muted-foreground">
            {userLevel.currentXP}/{userLevel.currentXP + userLevel.xpForNextLevel} XP para próximo nível
          </p>
        </div>
      </div>
    </aside>;
}