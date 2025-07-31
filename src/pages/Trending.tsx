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

const topPosts = [
  {
    id: 1,
    author: {
      name: "Ana Silva",
      avatar: "AS",
      level: 22,
      badge: "VIP"
    },
    content: {
      text: "🚀 Acabei de lançar meu primeiro projeto Web3! Depois de meses de desenvolvimento, finalmente consegui criar uma DApp que conecta gamers e permite trocas de itens entre diferentes jogos. O que vocês acham da ideia?",
      type: "text" as const,
      image: "https://images.unsplash.com/photo-1640161704729-cbe966a08476?w=600&h=400&fit=crop&crop=center"
    },
    engagement: {
      likes: 234,
      comments: 56,
      shares: 23,
      isLiked: true,
      isBookmarked: false
    },
    timestamp: "2h",
    group: "🚀 Web3 Brasil",
    featured: true,
    trending: 1
  },
  {
    id: 2,
    author: {
      name: "Carlos Mendes",
      avatar: "CM",
      level: 18,
      badge: "Moderador"
    },
    content: {
      text: "Tutorial completo: Como construir uma API GraphQL performática com Node.js e TypeScript. Incluí exemplos práticos de otimização e cache. 🔥",
      type: "text" as const,
      image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=400&fit=crop"
    },
    engagement: {
      likes: 189,
      comments: 34,
      shares: 18,
      isLiked: false,
      isBookmarked: true
    },
    timestamp: "4h",
    group: "💻 Desenvolvedores",
    trending: 2
  },
  {
    id: 3,
    author: {
      name: "Lisa Wang",
      avatar: "LW",
      level: 15,
      badge: "Premium"
    },
    content: {
      text: "Acabei de terminar um redesign completo do meu portfolio usando as novas funcionalidades de AI do Figma. O resultado ficou incrível! 🎨✨",
      type: "text" as const,
      image: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=600&h=400&fit=crop"
    },
    engagement: {
      likes: 167,
      comments: 28,
      shares: 15,
      isLiked: false,
      isBookmarked: false
    },
    timestamp: "6h",
    group: "🎨 Design",
    trending: 3
  }
];

const trendingPosts = [
  {
    author: {
      name: "Mike Torres",
      avatar: "MT",
      level: 12
    },
    content: {
      text: "Alguém mais está acompanhando o crescimento exponencial das ferramentas de AI para código? Copilot, ChatGPT, e agora o Cursor... O futuro chegou! 🤖",
      type: "text" as const
    },
    engagement: {
      likes: 145,
      comments: 42,
      shares: 12,
      isLiked: true,
      isBookmarked: true
    },
    timestamp: "8h",
    group: "🤖 AI & Bots"
  },
  {
    author: {
      name: "Sarah Connor",
      avatar: "SC",
      level: 19,
      badge: "Expert"
    },
    content: {
      text: "Live coding hoje às 20h! Vamos criar um sistema de notificações em tempo real com Socket.io e React. Quem vem? 🔴",
      type: "text" as const
    },
    engagement: {
      likes: 123,
      comments: 67,
      shares: 8,
      isLiked: false,
      isBookmarked: false
    },
    timestamp: "10h",
    group: "💻 Desenvolvedores"
  }
];

export default function Trending() {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
                  <Button className="bg-gradient-gaming border border-gaming-neon-purple/30 hover:border-gaming-neon-purple">
                    <Flame className="h-4 w-4 mr-2" />
                    Hoje
                  </Button>
                  <Button variant="outline" className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue">
                    <Clock className="h-4 w-4 mr-2" />
                    Esta Semana
                  </Button>
                  <Button variant="outline" className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue">
                    <Calendar className="h-4 w-4 mr-2" />
                    Este Mês
                  </Button>
                </div>

                {/* Top 3 Posts */}
                <Card className="bg-gradient-gaming border-gaming-neon-purple/30 overflow-hidden">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Trophy className="h-6 w-6 text-gaming-neon-gold" />
                      <h2 className="text-xl font-bold">🔥 Top 3 Posts da Semana</h2>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {topPosts.map((post) => (
                      <div key={post.id} className="relative">
                        {/* Trending Badge */}
                        <div className="absolute -top-2 -right-2 z-10">
                          <Badge className={
                            post.trending === 1 
                              ? "bg-gaming-neon-gold/20 text-gaming-neon-gold border-gaming-neon-gold/30" 
                              : post.trending === 2 
                              ? "bg-gaming-neon-blue/20 text-gaming-neon-blue border-gaming-neon-blue/30"
                              : "bg-gaming-neon-purple/20 text-gaming-neon-purple border-gaming-neon-purple/30"
                          }>
                            #{post.trending}
                          </Badge>
                        </div>
                        
                        {/* Post Content */}
                        <div className={`p-4 rounded-lg border transition-all duration-300 ${
                          post.trending === 1 
                            ? "border-gaming-neon-gold/30 shadow-[0_0_20px_rgba(255,215,0,0.2)]" 
                            : post.trending === 2 
                            ? "border-gaming-neon-blue/30 shadow-[0_0_15px_rgba(0,255,255,0.15)]"
                            : "border-gaming-neon-purple/30 shadow-[0_0_10px_rgba(147,51,234,0.1)]"
                        }`}>
                          <PostCard {...post} />
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Trending Feed */}
                <div className="space-y-6">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-gaming-neon-blue" />
                    <h3 className="text-lg font-semibold">Outros Posts em Alta</h3>
                  </div>
                  
                  {trendingPosts.map((post, index) => (
                    <PostCard key={index} {...post} />
                  ))}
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
                <Button className="bg-gradient-gaming border border-gaming-neon-purple/30 hover:border-gaming-neon-purple">
                  <Flame className="h-4 w-4 mr-2" />
                  Hoje
                </Button>
                <Button variant="outline" className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue">
                  <Clock className="h-4 w-4 mr-2" />
                  Esta Semana
                </Button>
                <Button variant="outline" className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue">
                  <Calendar className="h-4 w-4 mr-2" />
                  Este Mês
                </Button>
              </div>

              {/* Top 3 Posts */}
              <Card className="bg-gradient-gaming border-gaming-neon-purple/30 overflow-hidden">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Trophy className="h-6 w-6 text-gaming-neon-gold" />
                    <h2 className="text-xl font-bold">🔥 Top 3 Posts da Semana</h2>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {topPosts.map((post) => (
                    <div key={post.id} className="relative">
                      {/* Trending Badge */}
                      <div className="absolute -top-2 -right-2 z-10">
                        <Badge className={
                          post.trending === 1 
                            ? "bg-gaming-neon-gold/20 text-gaming-neon-gold border-gaming-neon-gold/30" 
                            : post.trending === 2 
                            ? "bg-gaming-neon-blue/20 text-gaming-neon-blue border-gaming-neon-blue/30"
                            : "bg-gaming-neon-purple/20 text-gaming-neon-purple border-gaming-neon-purple/30"
                        }>
                          #{post.trending}
                        </Badge>
                      </div>
                      
                      {/* Post Content */}
                      <div className={`p-4 rounded-lg border transition-all duration-300 ${
                        post.trending === 1 
                          ? "border-gaming-neon-gold/30 shadow-[0_0_20px_rgba(255,215,0,0.2)]" 
                          : post.trending === 2 
                          ? "border-gaming-neon-blue/30 shadow-[0_0_15px_rgba(0,255,255,0.15)]"
                          : "border-gaming-neon-purple/30 shadow-[0_0_10px_rgba(147,51,234,0.1)]"
                      }`}>
                        <PostCard {...post} />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Trending Feed */}
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-gaming-neon-blue" />
                  <h3 className="text-lg font-semibold">Outros Posts em Alta</h3>
                </div>
                
                {trendingPosts.map((post, index) => (
                  <PostCard key={index} {...post} />
                ))}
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