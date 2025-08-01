import { useState } from "react";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { RightSidebar } from "@/components/RightSidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { useRealRanking } from "@/hooks/useRealRanking";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy, 
  Crown, 
  Star, 
  Medal, 
  Zap,
  Calendar,
  TrendingUp,
  TrendingDown,
  Award
} from "lucide-react";

type FilterPeriod = 'week' | 'month' | 'allTime';

const rankingData = {
  week: {
    topPlayers: [
      {
        position: 1,
        user: { name: "Ana Silva", avatar: "AS", level: 25, badge: "Legend" },
        points: 892,
        achievements: ["🏆 Top Contributor", "💎 Diamond", "🔥 Streak Master"],
        progress: 78
      },
      {
        position: 2,
        user: { name: "Carlos Mendes", avatar: "CM", level: 23, badge: "Master" },
        points: 756,
        achievements: ["🥇 Gold Medal", "⚡ Power User", "🎯 Precision"],
        progress: 65
      },
      {
        position: 3,
        user: { name: "Lisa Wang", avatar: "LW", level: 22, badge: "Expert" },
        points: 623,
        achievements: ["🥈 Silver Medal", "🌟 Rising Star", "💬 Mentor"],
        progress: 54
      }
    ],
    rankings: [
      {
        position: 4,
        user: { name: "Mike Torres", avatar: "MT", level: 20, badge: "Pro" },
        points: 445,
        change: "+2"
      },
      {
        position: 5,
        user: { name: "Sarah Connor", avatar: "SC", level: 19, badge: "Advanced" },
        points: 389,
        change: "-1"
      },
      {
        position: 6,
        user: { name: "João Silva", avatar: "JS", level: 18, badge: "Intermediate" },
        points: 334,
        change: "+3"
      },
      {
        position: 7,
        user: { name: "Maria Santos", avatar: "MS", level: 17, badge: "Rising" },
        points: 298,
        change: "0"
      },
      {
        position: 8,
        user: { name: "Pedro Costa", avatar: "PC", level: 16, badge: "Active" },
        points: 267,
        change: "+1"
      }
    ]
  },
  month: {
    topPlayers: [
      {
        position: 1,
        user: { name: "Carlos Mendes", avatar: "CM", level: 23, badge: "Master" },
        points: 3420,
        achievements: ["🏆 Monthly Leader", "⚡ Power User", "🎯 Precision"],
        progress: 85
      },
      {
        position: 2,
        user: { name: "Ana Silva", avatar: "AS", level: 25, badge: "Legend" },
        points: 3245,
        achievements: ["💎 Diamond", "🔥 Streak Master", "🌟 Rising Star"],
        progress: 78
      },
      {
        position: 3,
        user: { name: "Mike Torres", avatar: "MT", level: 20, badge: "Pro" },
        points: 2890,
        achievements: ["🥉 Bronze Medal", "💬 Mentor", "🎯 Precision"],
        progress: 67
      }
    ],
    rankings: [
      {
        position: 4,
        user: { name: "Lisa Wang", avatar: "LW", level: 22, badge: "Expert" },
        points: 2567,
        change: "+1"
      },
      {
        position: 5,
        user: { name: "Sarah Connor", avatar: "SC", level: 19, badge: "Advanced" },
        points: 2234,
        change: "+2"
      },
      {
        position: 6,
        user: { name: "João Silva", avatar: "JS", level: 18, badge: "Intermediate" },
        points: 1987,
        change: "-1"
      },
      {
        position: 7,
        user: { name: "Maria Santos", avatar: "MS", level: 17, badge: "Rising" },
        points: 1756,
        change: "+3"
      },
      {
        position: 8,
        user: { name: "Pedro Costa", avatar: "PC", level: 16, badge: "Active" },
        points: 1543,
        change: "0"
      }
    ]
  },
  allTime: {
    topPlayers: [
      {
        position: 1,
        user: { name: "Ana Silva", avatar: "AS", level: 25, badge: "Legend" },
        points: 15420,
        achievements: ["🏆 Legend", "💎 Diamond", "🔥 Streak Master"],
        progress: 92
      },
      {
        position: 2,
        user: { name: "Carlos Mendes", avatar: "CM", level: 23, badge: "Master" },
        points: 14235,
        achievements: ["🥇 Gold Medal", "⚡ Power User", "🎯 Precision"],
        progress: 88
      },
      {
        position: 3,
        user: { name: "Lisa Wang", avatar: "LW", level: 22, badge: "Expert" },
        points: 12890,
        achievements: ["🥈 Silver Medal", "🌟 Rising Star", "💬 Mentor"],
        progress: 81
      }
    ],
    rankings: [
      {
        position: 4,
        user: { name: "Mike Torres", avatar: "MT", level: 20, badge: "Pro" },
        points: 11567,
        change: "+1"
      },
      {
        position: 5,
        user: { name: "Sarah Connor", avatar: "SC", level: 19, badge: "Advanced" },
        points: 10234,
        change: "0"
      },
      {
        position: 6,
        user: { name: "João Silva", avatar: "JS", level: 18, badge: "Intermediate" },
        points: 9876,
        change: "+2"
      },
      {
        position: 7,
        user: { name: "Maria Santos", avatar: "MS", level: 17, badge: "Rising" },
        points: 1756,
        change: "-1"
      },
      {
        position: 8,
        user: { name: "Pedro Costa", avatar: "PC", level: 16, badge: "Active" },
        points: 7654,
        change: "+3"
      }
    ]
  }
};

const getBadgeColor = (badge: string) => {
  const colors: { [key: string]: string } = {
    "Legend": "text-gaming-neon-gold border-gaming-neon-gold/30 bg-gaming-neon-gold/20",
    "Master": "text-gaming-neon-purple border-gaming-neon-purple/30 bg-gaming-neon-purple/20",
    "Expert": "text-gaming-neon-blue border-gaming-neon-blue/30 bg-gaming-neon-blue/20",
    "Pro": "text-gaming-neon-green border-gaming-neon-green/30 bg-gaming-neon-green/20",
    "Advanced": "text-blue-400 border-blue-400/30 bg-blue-400/20",
    "Intermediate": "text-purple-400 border-purple-400/30 bg-purple-400/20",
    "Rising": "text-green-400 border-green-400/30 bg-green-400/20",
    "Active": "text-yellow-400 border-yellow-400/30 bg-yellow-400/20"
  };
  return colors[badge] || "text-muted-foreground border-border/30 bg-muted/20";
};

const getFilterLabel = (period: FilterPeriod) => {
  const labels = {
    week: "da Semana",
    month: "do Mês", 
    allTime: "de Todos os Tempos"
  };
  return labels[period];
};

const getPointsLabel = (period: FilterPeriod) => {
  const labels = {
    week: "esta semana",
    month: "este mês",
    allTime: "pontos totais"
  };
  return labels[period];
};

export default function Ranking() {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePeriod, setActivePeriod] = useState<FilterPeriod>('week');
  const { ranking, userPosition, loading, hasUsers } = useRealRanking();
  const { user } = useAuth();
  
  // Helper functions
  const getBadgeForLevel = (level: number): string => {
    if (level < 3) return "Novato";
    if (level < 6) return "Iniciante";
    if (level < 10) return "Experiente";
    if (level < 15) return "Veterano";
    if (level < 20) return "Expert";
    return "Lenda";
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
                  <Trophy className="h-8 w-8 text-gaming-neon-gold" />
                  Ranking
                </h1>
                <p className="text-muted-foreground mt-2">
                  Os membros mais ativos e engajados da comunidade
                </p>
              </div>
            </div>

            {/* Period Filters */}
            <div className="flex flex-wrap gap-2">
              <Button 
                onClick={() => setActivePeriod('week')}
                className={`border transition-all duration-300 ${
                  activePeriod === 'week' 
                    ? 'bg-gradient-gaming border-gaming-neon-purple hover:border-gaming-neon-purple' 
                    : 'bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue'
                }`}
                variant={activePeriod === 'week' ? 'default' : 'outline'}
              >
                <Calendar className="h-4 w-4 mr-2" />
                Esta Semana
              </Button>
              <Button 
                onClick={() => setActivePeriod('month')}
                className={`border transition-all duration-300 ${
                  activePeriod === 'month' 
                    ? 'bg-gradient-gaming border-gaming-neon-purple hover:border-gaming-neon-purple' 
                    : 'bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue'
                }`}
                variant={activePeriod === 'month' ? 'default' : 'outline'}
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Este Mês
              </Button>
              <Button 
                onClick={() => setActivePeriod('allTime')}
                className={`border transition-all duration-300 ${
                  activePeriod === 'allTime' 
                    ? 'bg-gradient-gaming border-gaming-neon-purple hover:border-gaming-neon-purple' 
                    : 'bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue'
                }`}
                variant={activePeriod === 'allTime' ? 'default' : 'outline'}
              >
                <Award className="h-4 w-4 mr-2" />
                Todos os Tempos
              </Button>
            </div>

            {/* Top 3 Podium */}
            <Card className="bg-gradient-gaming border-gaming-neon-gold/30">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Crown className="h-6 w-6 text-gaming-neon-gold" />
                  <h2 className="text-xl font-bold">🏆 Top 3 {getFilterLabel(activePeriod)}</h2>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="p-6 rounded-lg border-2 border-muted">
                        <div className="text-center space-y-4">
                          <div className="h-16 w-16 mx-auto rounded-full bg-muted animate-pulse" />
                          <div className="h-6 bg-muted rounded animate-pulse" />
                          <div className="h-4 bg-muted rounded animate-pulse" />
                          <div className="h-8 bg-muted rounded animate-pulse" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : !hasUsers ? (
                  <div className="text-center py-12">
                    <Trophy className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <h3 className="text-lg font-medium mb-2">Nenhum ranking disponível</h3>
                    <p className="text-muted-foreground">O ranking será exibido assim que os membros começarem a desbloquear conquistas.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {ranking.slice(0, 3).map((player) => (
                      <div key={player.position} className="relative">
                        {/* Position Badge */}
                        <div className="absolute -top-2 -right-2 z-10">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                            player.position === 1 
                              ? "bg-gaming-neon-gold text-gaming-dark" 
                              : player.position === 2 
                              ? "bg-gray-400 text-gaming-dark"
                              : "bg-amber-600 text-gaming-dark"
                          }`}>
                            {player.position}
                          </div>
                        </div>
                        
                        {/* Player Card */}
                        <div className={`p-6 rounded-lg border-2 transition-all duration-300 ${
                          player.position === 1 
                            ? "border-gaming-neon-gold/50 shadow-[0_0_25px_rgba(255,215,0,0.3)]" 
                            : player.position === 2 
                            ? "border-gray-400/50 shadow-[0_0_20px_rgba(156,163,175,0.2)]"
                            : "border-amber-600/50 shadow-[0_0_15px_rgba(217,119,6,0.2)]"
                        }`}>
                          <div className="text-center space-y-4">
                            <Avatar className="h-16 w-16 mx-auto border-4 border-current/30">
                              {player.avatar_url ? (
                                <AvatarImage src={player.avatar_url} alt={player.display_name} />
                              ) : (
                                <AvatarFallback className="bg-gradient-gaming text-white font-bold text-lg">
                                  {player.display_name.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              )}
                            </Avatar>
                            
                            <div>
                              <h3 className="font-bold text-lg">{player.display_name}</h3>
                              <Badge className={getBadgeColor(getBadgeForLevel(player.level))}>
                                {getBadgeForLevel(player.level)}
                              </Badge>
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>Nível {player.level}</span>
                                <span>{player.achievements_count} conquistas</span>
                              </div>
                              <Progress value={(player.total_points % 100)} className="h-2" />
                            </div>
                            
                            <div className="text-center">
                              <p className="text-2xl font-bold text-gaming-neon-blue">
                                {player.total_points.toLocaleString()}
                              </p>
                              <p className="text-sm text-muted-foreground">pontos totais</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Full Ranking */}
            <Card className="bg-gaming-surface border-gaming-accent">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Medal className="h-6 w-6 text-gaming-neon-blue" />
                  <h2 className="text-xl font-bold">Classificação Completa</h2>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">
                    {[...Array(10)].map((_, i) => (
                      <div key={i} className="flex items-center gap-4 p-4 rounded-lg bg-gaming-dark/50">
                        <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
                        <div className="w-10 h-10 rounded-full bg-muted animate-pulse" />
                        <div className="flex-1">
                          <div className="h-4 bg-muted rounded mb-2 animate-pulse" />
                          <div className="h-3 bg-muted rounded w-32 animate-pulse" />
                        </div>
                        <div className="w-12 h-6 bg-muted rounded animate-pulse" />
                      </div>
                    ))}
                  </div>
                ) : !hasUsers ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Nenhum usuário no ranking ainda.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {ranking.slice(3).map((player) => (
                      <div 
                        key={player.user_id} 
                        className={`flex items-center gap-4 p-4 rounded-lg transition-colors ${
                          player.user_id === user?.id 
                            ? 'bg-gaming-neon-blue/10 border border-gaming-neon-blue/30' 
                            : 'bg-gaming-dark/50 hover:bg-gaming-dark'
                        }`}
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gaming-accent text-sm font-bold">
                          {player.position}
                        </div>
                        
                        <Avatar className="h-10 w-10 border-2 border-gaming-accent">
                          {player.avatar_url ? (
                            <AvatarImage src={player.avatar_url} alt={player.display_name} />
                          ) : (
                            <AvatarFallback className="bg-gradient-gaming text-white font-semibold">
                              {player.display_name.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          )}
                        </Avatar>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{player.display_name}</h3>
                            <Badge className={getBadgeColor(getBadgeForLevel(player.level))}>
                              {getBadgeForLevel(player.level)}
                            </Badge>
                            <Badge variant="outline">
                              Nv. {player.level}
                            </Badge>
                            {player.user_id === user?.id && (
                              <Badge className="text-xs bg-gaming-neon-blue/20 text-gaming-neon-blue">
                                Você
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {player.achievements_count} conquista{player.achievements_count !== 1 ? 's' : ''}
                          </p>
                        </div>
                        
                        <div className="text-right">
                          <p className="font-bold text-gaming-neon-blue">
                            {player.total_points.toLocaleString()}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            pontos totais
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Load More */}
            <div className="flex justify-center pt-8">
              <Button variant="outline" className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue">
                <Trophy className="h-4 w-4 mr-2" />
                Ver Mais Posições
              </Button>
            </div>
          </div>
            </main>
          </div>
        </div>
      ) : (
        // Layout Desktop
        <div className="flex w-full">
          <Sidebar />
          <main className="flex-1 max-w-6xl mx-auto p-6">
            <div className="space-y-6">
              {/* Header Section */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-neon bg-clip-text text-transparent flex items-center gap-3">
                    <Trophy className="h-8 w-8 text-gaming-neon-gold" />
                    Ranking
                  </h1>
                  <p className="text-muted-foreground mt-2">
                    Os membros mais ativos e engajados da comunidade
                  </p>
                </div>
              </div>

              {/* Top 3 Podium */}
              <Card className="bg-gaming-surface border-gaming-accent">
                <CardHeader>
                  <CardTitle className="text-xl text-center">Top 3 Podium</CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="flex justify-center items-end gap-4 mb-6">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="text-center">
                          <div className="h-20 w-20 mx-auto mb-4 rounded-t-lg bg-muted animate-pulse" />
                          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-muted animate-pulse" />
                          <div className="h-4 bg-muted rounded mb-2 animate-pulse" />
                          <div className="h-3 bg-muted rounded w-16 mx-auto animate-pulse" />
                        </div>
                      ))}
                    </div>
                  ) : !hasUsers ? (
                    <div className="text-center py-12">
                      <Trophy className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                      <h3 className="text-lg font-medium mb-2">Nenhum ranking disponível</h3>
                      <p className="text-muted-foreground">O ranking será exibido assim que os membros começarem a desbloquear conquistas.</p>
                    </div>
                  ) : (
                    <div className="flex justify-center items-end gap-4 mb-6">
                      {ranking.slice(0, 3).map((player, index) => {
                        const isFirst = player.position === 1;
                        const isSecond = player.position === 2;
                        const isThird = player.position === 3;
                        
                        return (
                          <div 
                            key={player.position}
                            className={`text-center ${
                              isFirst ? 'order-2' : isSecond ? 'order-1' : 'order-3'
                            }`}
                          >
                            <div className={`relative ${
                              isFirst ? 'h-24' : isSecond ? 'h-20' : 'h-16'
                            } w-20 mx-auto mb-4 rounded-t-lg bg-gradient-to-t ${
                              isFirst 
                                ? 'from-gaming-neon-gold/30 to-gaming-neon-gold/10 border-gaming-neon-gold/50' 
                                : isSecond 
                                ? 'from-gray-400/30 to-gray-400/10 border-gray-400/50'
                                : 'from-amber-600/30 to-amber-600/10 border-amber-600/50'
                            } border border-b-0 flex items-end justify-center pb-2`}>
                              <span className={`text-2xl font-bold ${
                                isFirst ? 'text-gaming-neon-gold' : 
                                isSecond ? 'text-gray-400' : 'text-amber-600'
                              }`}>
                                {player.position}
                              </span>
                            </div>
                            
                            <div className="relative mb-3">
                              <Avatar className={`mx-auto ${
                                isFirst ? 'w-16 h-16' : 'w-12 h-12'
                              } border-2 ${
                                isFirst ? 'border-gaming-neon-gold' : 
                                isSecond ? 'border-gray-400' : 'border-amber-600'
                              }`}>
                                {player.avatar_url ? (
                                  <AvatarImage src={player.avatar_url} alt={player.display_name} />
                                ) : (
                                  <AvatarFallback className="bg-gradient-gaming text-white font-bold">
                                    {player.display_name.charAt(0).toUpperCase()}
                                  </AvatarFallback>
                                )}
                              </Avatar>
                              
                              {isFirst && (
                                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                  <Trophy className="h-6 w-6 text-gaming-neon-gold" />
                                </div>
                              )}
                            </div>
                            
                            <div className="space-y-1">
                              <h3 className={`font-bold ${
                                isFirst ? 'text-lg' : 'text-base'
                              }`}>
                                {player.display_name}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                Nível {player.level}
                              </p>
                              <Badge className={`text-xs ${getBadgeColor(getBadgeForLevel(player.level))}`}>
                                {getBadgeForLevel(player.level)}
                              </Badge>
                              <p className={`font-bold ${
                                isFirst ? 'text-gaming-neon-gold text-lg' : 
                                isSecond ? 'text-gray-400' : 'text-amber-600'
                              }`}>
                                {player.total_points} pts
                              </p>
                              
                              <div className="text-xs text-muted-foreground">
                                {player.achievements_count} conquista{player.achievements_count !== 1 ? 's' : ''}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  
                  {userPosition && !loading && (
                    <div className="mt-6 p-4 bg-gaming-dark/30 rounded-lg border border-gaming-accent/30">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Sua posição no ranking</p>
                        <p className="text-lg font-bold text-gaming-neon-blue">
                          #{userPosition.position} de {userPosition.total_users}
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Full Ranking */}
              <Card className="bg-gaming-surface border-gaming-accent">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Classificação Completa</span>
                    <Badge variant="outline">Pontos Totais</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="space-y-3">
                      {[...Array(10)].map((_, i) => (
                        <div key={i} className="flex items-center gap-4 p-4 rounded-lg bg-gaming-dark/50">
                          <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
                          <div className="w-10 h-10 rounded-full bg-muted animate-pulse" />
                          <div className="flex-1">
                            <div className="h-4 bg-muted rounded mb-2 animate-pulse" />
                            <div className="h-3 bg-muted rounded w-32 animate-pulse" />
                          </div>
                          <div className="w-12 h-6 bg-muted rounded animate-pulse" />
                        </div>
                      ))}
                    </div>
                  ) : !hasUsers ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">Nenhum usuário no ranking ainda.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {ranking.map((player) => (
                        <div 
                          key={player.user_id} 
                          className={`flex items-center gap-4 p-4 rounded-lg transition-colors ${
                            player.user_id === user?.id 
                              ? 'bg-gaming-neon-blue/10 border border-gaming-neon-blue/30' 
                              : 'bg-gaming-dark/50 hover:bg-gaming-dark'
                          }`}
                        >
                          <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${
                            player.position <= 3 
                              ? player.position === 1 
                                ? 'bg-gaming-neon-gold text-gaming-dark'
                                : player.position === 2
                                ? 'bg-gray-400 text-gaming-dark'
                                : 'bg-amber-600 text-gaming-dark'
                              : 'bg-gaming-accent text-white'
                          }`}>
                            #{player.position}
                          </div>
                          
                          <Avatar className="h-10 w-10">
                            {player.avatar_url ? (
                              <AvatarImage src={player.avatar_url} alt={player.display_name} />
                            ) : (
                              <AvatarFallback className="bg-gradient-gaming text-white font-medium">
                                {player.display_name.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            )}
                          </Avatar>
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium">{player.display_name}</h3>
                              <Badge className={`text-xs ${getBadgeColor(getBadgeForLevel(player.level))}`}>
                                {getBadgeForLevel(player.level)}
                              </Badge>
                              {player.user_id === user?.id && (
                                <Badge className="text-xs bg-gaming-neon-blue/20 text-gaming-neon-blue">
                                  Você
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Nível {player.level} • {player.achievements_count} conquista{player.achievements_count !== 1 ? 's' : ''}
                            </p>
                          </div>
                          
                          <div className="text-right">
                            <p className="text-lg font-bold text-gaming-neon-blue">
                              {player.total_points}
                            </p>
                            <p className="text-xs text-muted-foreground">pontos</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </main>
          <RightSidebar />
        </div>
      )}
    </div>
  );
}