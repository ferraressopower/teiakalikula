
import { useState } from "react";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { RightSidebar } from "@/components/RightSidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTopActiveMembers } from "@/hooks/useTopActiveMembers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Activity as ActivityIcon, 
  Crown,
  RefreshCw,
  TrendingUp,
  MessageCircle,
  Heart,
  FileText
} from "lucide-react";

export default function Activity() {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { topMembers, loading, refreshTopMembers } = useTopActiveMembers();

  // Get the ranking badge for top members
  const getRankBadge = (rank: number) => {
    const badges = {
      1: { label: "🥇 1º", className: "bg-gaming-neon-gold text-black font-bold" },
      2: { label: "🥈 2º", className: "bg-gaming-neon-purple text-white font-bold" },
      3: { label: "🥉 3º", className: "bg-gaming-neon-blue text-white font-bold" }
    };
    return badges[rank as keyof typeof badges] || { label: `${rank}º`, className: "bg-gaming-accent text-white" };
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const ActivityContent = () => (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-neon bg-clip-text text-transparent flex items-center gap-3">
            <ActivityIcon className="h-8 w-8 text-gaming-neon-blue" />
            Membros Mais Ativos
          </h1>
          <p className="text-muted-foreground mt-2">
            Top 3 membros com mais interações nos últimos 7 dias
          </p>
        </div>
        <Button 
          variant="outline" 
          size="sm"
          onClick={refreshTopMembers}
          className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue"
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Atualizar
        </Button>
      </div>

      {/* Top Active Members */}
      <Card className="bg-gaming-surface border-gaming-accent">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <Crown className="h-6 w-6 text-gaming-neon-gold" />
            <h2 className="text-xl font-semibold text-gaming-neon-blue">
              Ranking Semanal
            </h2>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-4 rounded-lg bg-gaming-dark border border-gaming-accent animate-pulse">
                  <div className="h-16 w-16 bg-gaming-accent rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gaming-accent rounded w-3/4"></div>
                    <div className="h-3 bg-gaming-accent rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : topMembers.length > 0 ? (
            <div className="space-y-4">
              {topMembers.map((member) => {
                const badge = getRankBadge(member.rank);
                return (
                  <div key={member.user_id} className="flex items-center gap-4 p-4 rounded-lg bg-gaming-dark border border-gaming-accent hover:border-gaming-neon-blue/50 transition-all duration-300">
                    {/* Ranking Badge */}
                    <div className="flex-shrink-0">
                      <Badge className={`text-sm px-3 py-1 ${badge.className}`}>
                        {badge.label}
                      </Badge>
                    </div>
                    
                    {/* User Avatar */}
                    <Avatar className="h-16 w-16 border-2 border-gaming-accent">
                      {member.avatar_url ? (
                        <AvatarImage src={member.avatar_url} alt={member.display_name} />
                      ) : (
                        <AvatarFallback className="bg-gradient-gaming text-white font-semibold text-lg">
                          {member.display_name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    
                    {/* Member Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gaming-neon-blue text-lg truncate">
                          {member.display_name}
                        </h3>
                        <TrendingUp className="h-4 w-4 text-gaming-neon-green" />
                      </div>
                      
                      {/* Interaction Stats */}
                      <div className="flex flex-wrap gap-3 text-sm">
                        <div className="flex items-center gap-1 text-gaming-neon-blue">
                          <FileText className="h-3 w-3" />
                          <span>{member.posts_created} posts</span>
                        </div>
                        <div className="flex items-center gap-1 text-gaming-neon-purple">
                          <MessageCircle className="h-3 w-3" />
                          <span>{member.comments_made} comentários</span>
                        </div>
                        <div className="flex items-center gap-1 text-red-500">
                          <Heart className="h-3 w-3" />
                          <span>{member.likes_given} likes</span>
                        </div>
                      </div>
                      
                      <div className="mt-2">
                        <Badge variant="outline" className="text-gaming-neon-gold border-gaming-neon-gold">
                          {member.total_interactions} interações totais
                        </Badge>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="flex flex-col items-center gap-4">
                <TrendingUp className="h-16 w-16 text-muted-foreground" />
                <div>
                  <p className="text-lg font-medium text-muted-foreground mb-2">
                    Nenhuma atividade nos últimos 7 dias
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Os membros mais ativos aparecerão aqui quando houver interações na comunidade.
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Weekly Activity Summary */}
      {topMembers.length > 0 && (
        <Card className="bg-gaming-surface border-gaming-accent">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gaming-neon-blue mb-4">
              Resumo da Semana
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 rounded-lg bg-gaming-dark border border-gaming-accent">
                <FileText className="h-8 w-8 text-gaming-neon-blue mx-auto mb-2" />
                <p className="text-2xl font-bold text-gaming-neon-blue">
                  {topMembers.reduce((sum, member) => sum + member.posts_created, 0)}
                </p>
                <p className="text-sm text-muted-foreground">Posts Criados</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-gaming-dark border border-gaming-accent">
                <MessageCircle className="h-8 w-8 text-gaming-neon-purple mx-auto mb-2" />
                <p className="text-2xl font-bold text-gaming-neon-purple">
                  {topMembers.reduce((sum, member) => sum + member.comments_made, 0)}
                </p>
                <p className="text-sm text-muted-foreground">Comentários</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-gaming-dark border border-gaming-accent">
                <Heart className="h-8 w-8 text-red-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-red-500">
                  {topMembers.reduce((sum, member) => sum + member.likes_given, 0)}
                </p>
                <p className="text-sm text-muted-foreground">Likes Dados</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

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
              <ActivityContent />
            </main>
          </div>
        </div>
      ) : (
        // Layout Desktop
        <div className="flex w-full">
          <Sidebar />
          <main className="flex-1 max-w-4xl mx-auto p-6">
            <ActivityContent />
          </main>
          <RightSidebar />
        </div>
      )}
    </div>
  );
}
