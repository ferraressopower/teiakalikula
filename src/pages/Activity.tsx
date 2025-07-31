import { useState } from "react";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { RightSidebar } from "@/components/RightSidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { useActivities } from "@/hooks/useActivities";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Activity as ActivityIcon, 
  Heart, 
  MessageCircle, 
  UserPlus, 
  Share2, 
  Bookmark,
  Trophy,
  Users,
  Filter,
  Crown,
  RefreshCw
} from "lucide-react";


const activityTypes = [
  { label: "Todas", value: "all", icon: ActivityIcon },
  { label: "Curtidas", value: "like", icon: Heart },
  { label: "Comentários", value: "comment", icon: MessageCircle },
  { label: "Novos Membros", value: "join", icon: UserPlus },
  { label: "Compartilhamentos", value: "share", icon: Share2 },
  { label: "Salvos", value: "bookmark", icon: Bookmark },
  { label: "Conquistas", value: "achievement", icon: Trophy }
];

// Top active members data
const topActiveMembers = [
  { name: "Ana Silva", avatar: "AS", level: 22, interactions: 47, rank: 1 },
  { name: "Carlos Mendes", avatar: "CM", level: 15, interactions: 34, rank: 2 },
  { name: "Lisa Wang", avatar: "LW", level: 18, interactions: 28, rank: 3 },
  { name: "Sarah Connor", avatar: "SC", level: 19, interactions: 23, rank: 4 },
  { name: "Mike Torres", avatar: "MT", level: 12, interactions: 19, rank: 5 }
];

export default function Activity() {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const { activities: realActivities, loading, formatTimeAgo, refetch } = useActivities();

  // Get icon and color for activity type
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'post': return { icon: MessageCircle, color: 'text-gaming-neon-blue' };
      case 'comment': return { icon: MessageCircle, color: 'text-gaming-neon-blue' };
      case 'like': return { icon: Heart, color: 'text-red-500' };
      case 'join': return { icon: UserPlus, color: 'text-gaming-neon-green' };
      case 'share': return { icon: Share2, color: 'text-gaming-neon-purple' };
      case 'bookmark': return { icon: Bookmark, color: 'text-gaming-neon-gold' };
      case 'achievement': return { icon: Trophy, color: 'text-gaming-neon-gold' };
      case 'group_create': return { icon: Users, color: 'text-gaming-neon-blue' };
      default: return { icon: ActivityIcon, color: 'text-muted-foreground' };
    }
  };

  // Filter activities based on selected filter
  const filteredActivities = selectedFilter === "all" 
    ? realActivities 
    : realActivities.filter(activity => activity.activity_type === selectedFilter);

  // Get the ranking badge for top members
  const getRankBadge = (rank: number) => {
    const badges = {
      1: { label: "Top 1", className: "bg-gaming-neon-gold text-black" },
      2: { label: "Top 2", className: "bg-gaming-neon-purple text-white" },
      3: { label: "Top 3", className: "bg-gaming-neon-blue text-white" }
    };
    return badges[rank as keyof typeof badges] || { label: `Top ${rank}`, className: "bg-gaming-accent text-white" };
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={toggleSidebar} />
      
      {isMobile ? (
        // Layout Mobile
        <div className="flex flex-col w-full">
          {/* Overlay do Sidebar Mobile */}
          {sidebarOpen && (
            <div 
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}
          
          {/* Sidebar Mobile */}
          <div className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-50 transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } w-64 lg:hidden`}>
            <Sidebar />
          </div>

          {/* Conteúdo Principal Mobile */}
          <div className="flex-1">
            <main className="max-w-full mx-auto p-4">
          <div className="space-y-6">
            
            {/* Header Section */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-neon bg-clip-text text-transparent flex items-center gap-3">
                  <ActivityIcon className="h-8 w-8 text-gaming-neon-blue" />
                  Atividades
                </h1>
                <p className="text-muted-foreground mt-2">
                  Acompanhe o que está acontecendo na comunidade
                </p>
              </div>
            </div>

            {/* Activity Filters */}
            <div className="flex flex-wrap gap-2 overflow-x-auto scrollbar-hide">
              {activityTypes.map((type) => (
                <Button
                  key={type.value}
                  onClick={() => setSelectedFilter(type.value)}
                  variant={selectedFilter === type.value ? "default" : "outline"}
                  className={
                    selectedFilter === type.value 
                      ? "bg-gradient-gaming border border-gaming-neon-purple/30 hover:border-gaming-neon-purple transition-all duration-300"
                      : "bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue transition-all duration-300"
                  }
                  size="sm"
                >
                  <type.icon className="h-4 w-4 mr-2" />
                  {type.label}
                </Button>
              ))}
            </div>

            {/* Top Active Members - Only show in "all" filter */}
            {selectedFilter === "all" && (
              <Card className="bg-gaming-surface border-gaming-accent">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Crown className="h-5 w-5 text-gaming-neon-gold" />
                    <h3 className="text-lg font-semibold text-gaming-neon-blue">
                      Membros Mais Ativos da Semana
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {topActiveMembers.slice(0, 3).map((member) => {
                      const badge = getRankBadge(member.rank);
                      return (
                        <div key={member.name} className="flex items-center gap-3 p-3 rounded-lg bg-gaming-dark border border-gaming-accent hover:border-gaming-neon-blue/50 transition-all duration-300">
                          <Avatar className="h-12 w-12 border-2 border-gaming-accent">
                            <AvatarFallback className="bg-gradient-gaming text-white font-semibold">
                              {member.avatar}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-gaming-neon-blue truncate">
                                {member.name}
                              </p>
                              <Badge className={`text-xs ${badge.className}`}>
                                {badge.label}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {member.interactions} interações nos últimos 7 dias
                            </p>
                            <Badge variant="outline" className="text-xs mt-1">
                              Nv. {member.level}
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Activity Feed */}
            <div className="space-y-4">
              {loading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Card key={i} className="bg-gaming-surface border-gaming-accent">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4 animate-pulse">
                          <div className="h-8 w-8 bg-gaming-accent rounded-lg"></div>
                          <div className="h-10 w-10 bg-gaming-accent rounded-full"></div>
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gaming-accent rounded w-3/4"></div>
                            <div className="h-3 bg-gaming-accent rounded w-1/2"></div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : filteredActivities.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Feed de Atividades</h3>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => refetch()}
                      className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Atualizar
                    </Button>
                  </div>
                  {filteredActivities.map((activity) => {
                    const { icon: ActivityIconComponent, color } = getActivityIcon(activity.activity_type);
                    return (
                      <Card key={activity.id} className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue/50 transition-all duration-300 animate-fade-in">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            {/* Activity Icon */}
                            <div className="flex-shrink-0">
                              <div className={`p-2 rounded-lg bg-gaming-dark border border-current/20 ${color}`}>
                                <ActivityIconComponent className="h-4 w-4" />
                              </div>
                            </div>
                            
                            {/* User Avatar */}
                            <div className="flex-shrink-0">
                              <Avatar className="h-10 w-10 border-2 border-gaming-accent">
                                <AvatarFallback className="bg-gradient-gaming text-white font-semibold">
                                  {activity.user_avatar}
                                </AvatarFallback>
                              </Avatar>
                            </div>
                            
                            {/* Activity Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm">
                                    <span className="font-semibold text-gaming-neon-blue">
                                      {activity.user_name}
                                    </span>
                                    <Badge variant="outline" className="ml-2 text-xs">
                                      Nv. {activity.user_level}
                                    </Badge>
                                    <span className="text-muted-foreground ml-2">
                                      {activity.action_text}
                                    </span>
                                  </p>
                                  {activity.target_text && (
                                    <p className="font-medium text-foreground mt-1 truncate">
                                      {activity.target_text}
                                    </p>
                                  )}
                                </div>
                                <span className="text-xs text-muted-foreground flex-shrink-0">
                                  {formatTimeAgo(activity.created_at)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <Card className="bg-gaming-surface border-gaming-accent">
                  <CardContent className="p-8 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Filter className="h-12 w-12 text-muted-foreground" />
                      <p className="text-lg font-medium text-muted-foreground">
                        Nenhuma atividade encontrada
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Não há atividades do tipo "{activityTypes.find(t => t.value === selectedFilter)?.label}" para exibir.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Load More */}
            {filteredActivities.length > 0 && (
              <div className="flex justify-center pt-8">
                <Button variant="outline" className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue transition-all duration-300">
                  <ActivityIcon className="h-4 w-4 mr-2" />
                  Carregar Mais Atividades
                </Button>
              </div>
            )}
          </div>
            </main>
          </div>
        </div>
      ) : (
        // Layout Desktop
        <div className="flex w-full">
          <Sidebar />
          <main className="flex-1 max-w-4xl mx-auto p-6">
            <div className="space-y-6">
              {/* Header Section */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-neon bg-clip-text text-transparent flex items-center gap-3">
                    <ActivityIcon className="h-8 w-8 text-gaming-neon-blue" />
                    Atividades
                  </h1>
                  <p className="text-muted-foreground mt-2">
                    Acompanhe o que está acontecendo na comunidade
                  </p>
                </div>
              </div>

              {/* Activity Filters */}
              <div className="flex flex-wrap gap-2">
                {activityTypes.map((type) => (
                  <Button
                    key={type.value}
                    onClick={() => setSelectedFilter(type.value)}
                    variant={selectedFilter === type.value ? "default" : "outline"}
                    className={
                      selectedFilter === type.value 
                        ? "bg-gradient-gaming border border-gaming-neon-purple/30 hover:border-gaming-neon-purple transition-all duration-300"
                        : "bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue transition-all duration-300"
                    }
                    size="sm"
                  >
                    <type.icon className="h-4 w-4 mr-2" />
                    {type.label}
                  </Button>
                ))}
              </div>

              {/* Top Active Members - Only show in "all" filter */}
              {selectedFilter === "all" && (
                <Card className="bg-gaming-surface border-gaming-accent">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Crown className="h-5 w-5 text-gaming-neon-gold" />
                      <h3 className="text-lg font-semibold text-gaming-neon-blue">
                        Membros Mais Ativos da Semana
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {topActiveMembers.slice(0, 3).map((member) => {
                        const badge = getRankBadge(member.rank);
                        return (
                          <div key={member.name} className="flex items-center gap-3 p-3 rounded-lg bg-gaming-dark border border-gaming-accent hover:border-gaming-neon-blue/50 transition-all duration-300">
                            <Avatar className="h-12 w-12 border-2 border-gaming-accent">
                              <AvatarFallback className="bg-gradient-gaming text-white font-semibold">
                                {member.avatar}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-gaming-neon-blue truncate">
                                  {member.name}
                                </p>
                                <Badge className={`text-xs ${badge.className}`}>
                                  {badge.label}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {member.interactions} interações nos últimos 7 dias
                              </p>
                              <Badge variant="outline" className="text-xs mt-1">
                                Nv. {member.level}
                              </Badge>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Activity Feed */}
              <div className="space-y-4">
                {loading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <Card key={i} className="bg-gaming-surface border-gaming-accent">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4 animate-pulse">
                            <div className="h-8 w-8 bg-gaming-accent rounded-lg"></div>
                            <div className="h-10 w-10 bg-gaming-accent rounded-full"></div>
                            <div className="flex-1 space-y-2">
                              <div className="h-4 bg-gaming-accent rounded w-3/4"></div>
                              <div className="h-3 bg-gaming-accent rounded w-1/2"></div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : filteredActivities.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Feed de Atividades</h3>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => refetch()}
                        className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue"
                      >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Atualizar
                      </Button>
                    </div>
                    {filteredActivities.map((activity) => {
                      const { icon: ActivityIconComponent, color } = getActivityIcon(activity.activity_type);
                      return (
                        <Card key={activity.id} className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue/50 transition-all duration-300 animate-fade-in">
                          <CardContent className="p-4">
                            <div className="flex items-start gap-4">
                              {/* Activity Icon */}
                              <div className="flex-shrink-0">
                                <div className={`p-2 rounded-lg bg-gaming-dark border border-current/20 ${color}`}>
                                  <ActivityIconComponent className="h-4 w-4" />
                                </div>
                              </div>
                              
                              {/* User Avatar */}
                              <div className="flex-shrink-0">
                                <Avatar className="h-10 w-10 border-2 border-gaming-accent">
                                  <AvatarFallback className="bg-gradient-gaming text-white font-semibold">
                                    {activity.user_avatar}
                                  </AvatarFallback>
                                </Avatar>
                              </div>
                              
                              {/* Activity Content */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0 flex-1">
                                    <p className="text-sm">
                                      <span className="font-semibold text-gaming-neon-blue">
                                        {activity.user_name}
                                      </span>
                                      <Badge variant="outline" className="ml-2 text-xs">
                                        Nv. {activity.user_level}
                                      </Badge>
                                      <span className="text-muted-foreground ml-2">
                                        {activity.action_text}
                                      </span>
                                    </p>
                                    {activity.target_text && (
                                      <p className="font-medium text-foreground mt-1 truncate">
                                        {activity.target_text}
                                      </p>
                                    )}
                                  </div>
                                  <span className="text-xs text-muted-foreground flex-shrink-0">
                                    {formatTimeAgo(activity.created_at)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <Card className="bg-gaming-surface border-gaming-accent">
                    <CardContent className="p-8 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Filter className="h-12 w-12 text-muted-foreground" />
                        <p className="text-lg font-medium text-muted-foreground">
                          Nenhuma atividade encontrada
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Não há atividades do tipo "{activityTypes.find(t => t.value === selectedFilter)?.label}" para exibir.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Load More */}
              {filteredActivities.length > 0 && (
                <div className="flex justify-center pt-8">
                  <Button variant="outline" className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue transition-all duration-300">
                    <ActivityIcon className="h-4 w-4 mr-2" />
                    Carregar Mais Atividades
                  </Button>
                </div>
              )}
            </div>
          </main>
          <RightSidebar />
        </div>
      )}
    </div>
  );
}