import { useState } from "react";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { RightSidebar } from "@/components/RightSidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { PostCard } from "@/components/PostCard";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Flame, TrendingUp, Clock, Calendar, Trophy } from "lucide-react";
import { useTrendingPosts } from "@/hooks/useTrendingPosts";


export default function Trending() {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { topPosts, trendingPosts, loading, activePeriod, changePeriod } = useTrendingPosts();

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const getPeriodLabel = () => {
    switch (activePeriod) {
      case 'today': return 'Hoje';
      case 'week': return 'Desta Semana';
      case 'month': return 'Deste Mês';
      default: return 'Desta Semana';
    }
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
                      <Flame className="h-8 w-8 text-orange-500" />
                      Em Alta
                    </h1>
                    <p className="text-muted-foreground mt-2">
                      Conteúdo que está bombando na comunidade
                    </p>
                  </div>
                </div>

                {/* Filter Buttons */}
                <div className="flex flex-wrap gap-2">
                  <Button 
                    className={activePeriod === 'today' ? "bg-gradient-gaming border border-gaming-neon-purple/30 hover:border-gaming-neon-purple" : "bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue"}
                    variant={activePeriod === 'today' ? "default" : "outline"}
                    onClick={() => changePeriod('today')}
                  >
                    <Flame className="h-4 w-4 mr-2" />
                    Hoje
                  </Button>
                  <Button 
                    className={activePeriod === 'week' ? "bg-gradient-gaming border border-gaming-neon-purple/30 hover:border-gaming-neon-purple" : "bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue"}
                    variant={activePeriod === 'week' ? "default" : "outline"}
                    onClick={() => changePeriod('week')}
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    Esta Semana
                  </Button>
                  <Button 
                    className={activePeriod === 'month' ? "bg-gradient-gaming border border-gaming-neon-purple/30 hover:border-gaming-neon-purple" : "bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue"}
                    variant={activePeriod === 'month' ? "default" : "outline"}
                    onClick={() => changePeriod('month')}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Este Mês
                  </Button>
                </div>

                {/* Top 3 Posts */}
                <Card className="bg-gradient-gaming border-gaming-neon-purple/30 overflow-hidden">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Trophy className="h-6 w-6 text-gaming-neon-gold" />
                      <h2 className="text-xl font-bold">🔥 Top 3 Posts {getPeriodLabel()}</h2>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {loading ? (
                      <div className="flex justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                      </div>
                    ) : topPosts.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <p>Nenhum post encontrado para o período selecionado.</p>
                      </div>
                    ) : (
                      topPosts.map((post, index) => (
                        <div key={post.id} className="relative">
                          {/* Trending Badge */}
                          <div className="absolute -top-2 -right-2 z-10">
                            <Badge className={
                              index === 0 
                                ? "bg-gaming-neon-gold/20 text-gaming-neon-gold border-gaming-neon-gold/30" 
                                : index === 1 
                                ? "bg-gaming-neon-blue/20 text-gaming-neon-blue border-gaming-neon-blue/30"
                                : "bg-gaming-neon-purple/20 text-gaming-neon-purple border-gaming-neon-purple/30"
                            }>
                              #{index + 1}
                            </Badge>
                          </div>
                          
                          {/* Post Content */}
                          <div className={`p-4 rounded-lg border transition-all duration-300 ${
                            index === 0 
                              ? "border-gaming-neon-gold/30 shadow-[0_0_20px_rgba(255,215,0,0.2)]" 
                              : index === 1 
                              ? "border-gaming-neon-blue/30 shadow-[0_0_15px_rgba(0,255,255,0.15)]"
                              : "border-gaming-neon-purple/30 shadow-[0_0_10px_rgba(147,51,234,0.1)]"
                          }`}>
                            <PostCard {...post} />
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                {/* Trending Feed */}
                <div className="space-y-6">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-gaming-neon-blue" />
                    <h3 className="text-lg font-semibold">Outros Posts em Alta</h3>
                  </div>
                  
                  {loading ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : trendingPosts.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>Nenhum post adicional encontrado para o período selecionado.</p>
                    </div>
                  ) : (
                    trendingPosts.map((post, index) => (
                      <PostCard key={post.id || index} {...post} />
                    ))
                  )}
                </div>

                {/* Load More */}
                <div className="flex justify-center pt-8">
                  <Button variant="outline" className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Carregar Mais Posts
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
          <main className="flex-1 max-w-4xl mx-auto p-6">
            {/* ... keep existing code (content) */}
            <div className="space-y-6">
              
              {/* Header Section */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-neon bg-clip-text text-transparent flex items-center gap-3">
                    <Flame className="h-8 w-8 text-orange-500" />
                    Em Alta
                  </h1>
                  <p className="text-muted-foreground mt-2">
                    Conteúdo que está bombando na comunidade
                  </p>
                </div>
              </div>

               {/* Filter Buttons */}
              <div className="flex flex-wrap gap-2">
                <Button 
                  className={activePeriod === 'today' ? "bg-gradient-gaming border border-gaming-neon-purple/30 hover:border-gaming-neon-purple" : "bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue"}
                  variant={activePeriod === 'today' ? "default" : "outline"}
                  onClick={() => changePeriod('today')}
                >
                  <Flame className="h-4 w-4 mr-2" />
                  Hoje
                </Button>
                <Button 
                  className={activePeriod === 'week' ? "bg-gradient-gaming border border-gaming-neon-purple/30 hover:border-gaming-neon-purple" : "bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue"}
                  variant={activePeriod === 'week' ? "default" : "outline"}
                  onClick={() => changePeriod('week')}
                >
                  <Clock className="h-4 w-4 mr-2" />
                  Esta Semana
                </Button>
                <Button 
                  className={activePeriod === 'month' ? "bg-gradient-gaming border border-gaming-neon-purple/30 hover:border-gaming-neon-purple" : "bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue"}
                  variant={activePeriod === 'month' ? "default" : "outline"}
                  onClick={() => changePeriod('month')}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Este Mês
                </Button>
              </div>

              {/* Top 3 Posts */}
              <Card className="bg-gradient-gaming border-gaming-neon-purple/30 overflow-hidden">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Trophy className="h-6 w-6 text-gaming-neon-gold" />
                  <h2 className="text-xl font-bold">🔥 Top 3 Posts {getPeriodLabel()}</h2>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {loading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : topPosts.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Nenhum post encontrado para o período selecionado.</p>
                  </div>
                ) : (
                  topPosts.map((post, index) => (
                    <div key={post.id} className="relative">
                      {/* Trending Badge */}
                      <div className="absolute -top-2 -right-2 z-10">
                        <Badge className={
                          index === 0 
                            ? "bg-gaming-neon-gold/20 text-gaming-neon-gold border-gaming-neon-gold/30" 
                            : index === 1 
                            ? "bg-gaming-neon-blue/20 text-gaming-neon-blue border-gaming-neon-blue/30"
                            : "bg-gaming-neon-purple/20 text-gaming-neon-purple border-gaming-neon-purple/30"
                        }>
                          #{index + 1}
                        </Badge>
                      </div>
                      
                      {/* Post Content */}
                      <div className={`p-4 rounded-lg border transition-all duration-300 ${
                        index === 0 
                          ? "border-gaming-neon-gold/30 shadow-[0_0_20px_rgba(255,215,0,0.2)]" 
                          : index === 1 
                          ? "border-gaming-neon-blue/30 shadow-[0_0_15px_rgba(0,255,255,0.15)]"
                          : "border-gaming-neon-purple/30 shadow-[0_0_10px_rgba(147,51,234,0.1)]"
                      }`}>
                        <PostCard {...post} />
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
              </Card>

              {/* Trending Feed */}
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-gaming-neon-blue" />
                  <h3 className="text-lg font-semibold">Outros Posts em Alta</h3>
                </div>
                
                {loading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : trendingPosts.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Nenhum post adicional encontrado para o período selecionado.</p>
                  </div>
                ) : (
                  trendingPosts.map((post, index) => (
                    <PostCard key={post.id || index} {...post} />
                  ))
                )}
              </div>

              {/* Load More */}
              <div className="flex justify-center pt-8">
                <Button variant="outline" className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Carregar Mais Posts
                </Button>
              </div>
            </div>
          </main>
          <RightSidebar />
        </div>
      )}
    </div>
  );
}