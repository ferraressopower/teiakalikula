import { PostCard } from "./PostCard";
import { CreatePost } from "./CreatePost";
import { QuizGallery } from "./QuizGallery";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Flame, TrendingUp, Calendar, Brain, ChevronDown, Plus } from "lucide-react";
import { useState } from "react";
import { Post } from "@/contexts/PostContext";
import { usePosts } from "@/hooks/usePosts";
import { useNavigate } from "react-router-dom";
import { useEvents } from "@/hooks/useEvents";
import { useUserPermissions } from "@/hooks/useUserPermissions";
import { CreateEventModal } from "./modals/CreateEventModal";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";


export function MainFeed() {
  const { posts: allPosts, createPost, loading } = usePosts();
  const { events, loading: eventsLoading } = useEvents();
  const { permissions } = useUserPermissions();
  const [activeFilter, setActiveFilter] = useState("recent");
  const [postsToShow, setPostsToShow] = useState(15);
  const [showCreateEventModal, setShowCreateEventModal] = useState(false);
  const navigate = useNavigate();

  const handlePostCreated = async (newPost: Post) => {
    await createPost({
      content: newPost.content,
      group: newPost.group,
      groupId: newPost.groupId,
      featured: newPost.featured,
      isPinned: newPost.isPinned,
    });
  };

  // Função para calcular score de engajamento
  const calculateEngagementScore = (post: Post) => {
    return post.engagement.likes + (post.engagement.comments * 2) + (post.engagement.shares * 3);
  };

  // Função para ordenar posts baseado no filtro ativo
  const getSortedPosts = () => {
    let sortedPosts = [...allPosts];
    
    if (activeFilter === "trending") {
      // Ordenar por engajamento (trending)
      sortedPosts.sort((a, b) => calculateEngagementScore(b) - calculateEngagementScore(a));
    } else if (activeFilter === "recent") {
      // Ordenar por data de criação (mais recente primeiro)
      // Como os posts já vêm ordenados por created_at DESC do Supabase, mantemos a ordem
      return sortedPosts;
    }
    
    return sortedPosts;
  };

  const allSortedPosts = getSortedPosts();
  const posts = allSortedPosts.slice(0, postsToShow);
  const hasMorePosts = allSortedPosts.length > postsToShow;

  const loadMorePosts = () => {
    setPostsToShow(prev => prev + 15);
  };

  return (
    <div className="flex-1 max-w-2xl mx-auto py-6 space-y-6">
      
      {/* Weekly Highlights with Learning Tab */}
      <Card className="bg-gradient-gaming border-gaming-neon-purple/30">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Flame className="h-5 w-5 text-orange-500" />
            <span>Destaques da Semana</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="highlights" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-gaming-surface/50">
              <TabsTrigger value="highlights" className="data-[state=active]:bg-gaming-neon-blue/20 data-[state=active]:text-gaming-neon-blue">
                <Flame className="h-4 w-4 mr-2" />
                Eventos
              </TabsTrigger>
              <TabsTrigger value="learning" className="data-[state=active]:bg-gaming-neon-green/20 data-[state=active]:text-gaming-neon-green">
                <Brain className="h-4 w-4 mr-2" />
                Aprendizado
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="highlights" className="mt-6">
              <div className="space-y-4">
                {/* Admin Create Event Button */}
                {permissions.isAdmin && (
                  <div className="flex justify-end">
                    <Button
                      onClick={() => setShowCreateEventModal(true)}
                      className="bg-gaming-neon-blue/20 hover:bg-gaming-neon-blue/30 text-gaming-neon-blue border border-gaming-neon-blue/30"
                      size="sm"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Criar Evento
                    </Button>
                  </div>
                )}

                {/* Events Display */}
                {eventsLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : events.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Nenhum evento disponível no momento.</p>
                    {permissions.isAdmin && (
                      <p className="text-sm mt-2">Crie o primeiro evento da comunidade!</p>
                    )}
                  </div>
                ) : events.length <= 3 ? (
                  // Grid layout for 3 or fewer events
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {events.map((event) => (
                        <div 
                          key={event.id} 
                          className="p-4 rounded-lg bg-gaming-surface border border-border/50 hover:border-gaming-neon-blue/60 hover:shadow-neon hover:scale-105 transition-all duration-300 cursor-pointer group"
                          onClick={() => navigate(`/destaque/${encodeURIComponent(event.slug)}`)}
                        >
                        <div className="flex items-center justify-between mb-2">
                          <Badge className="bg-gaming-neon-blue/20 text-gaming-neon-blue border-gaming-neon-blue/30">
                            Evento
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(event.date_time), "dd MMM", { locale: ptBR })}
                          </span>
                        </div>
                        <h4 className="font-semibold mb-1 truncate">{event.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {event.participants_count} participante{event.participants_count !== 1 ? 's' : ''}
                          {event.max_participants && ` / ${event.max_participants}`}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  // Horizontal scroll layout for more than 3 events
                  <div className="relative">
                    <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 snap-x snap-mandatory">
                      {events.map((event) => (
                        <div 
                          key={event.id} 
                          className="flex-none w-64 p-4 rounded-lg bg-gaming-surface border border-border/50 hover:border-gaming-neon-blue/60 hover:shadow-neon hover:scale-105 transition-all duration-300 cursor-pointer group snap-start"
                          onClick={() => navigate(`/destaque/${encodeURIComponent(event.slug)}`)}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <Badge className="bg-gaming-neon-blue/20 text-gaming-neon-blue border-gaming-neon-blue/30">
                              Evento
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(event.date_time), "dd MMM", { locale: ptBR })}
                            </span>
                          </div>
                          <h4 className="font-semibold mb-1 truncate">{event.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {event.participants_count} participante{event.participants_count !== 1 ? 's' : ''}
                            {event.max_participants && ` / ${event.max_participants}`}
                          </p>
                        </div>
                      ))}
                    </div>
                    {events.length > 3 && (
                      <div className="text-center mt-4">
                        <p className="text-xs text-muted-foreground">
                          Deslize para ver mais eventos →
                        </p>
                      </div>
                    )}
                  </div>
                )}

              </div>
            </TabsContent>
            
            <TabsContent value="learning" className="mt-6">
              <QuizGallery />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Create Post */}
      <CreatePost onPostCreated={handlePostCreated} />

      {/* Feed Filter */}
      <div className="flex items-center space-x-2 pb-4 border-b border-border/30">
        <Badge 
          variant={activeFilter === "recent" ? "default" : "outline"}
          className={activeFilter === "recent" ? "bg-primary text-primary-foreground cursor-pointer" : "cursor-pointer hover:bg-accent"}
          onClick={() => setActiveFilter("recent")}
        >
          <Calendar className="h-3 w-3 mr-1" />
          🕓 Recentes
        </Badge>
        <Badge 
          variant={activeFilter === "trending" ? "default" : "outline"}
          className={activeFilter === "trending" ? "bg-primary text-primary-foreground cursor-pointer" : "cursor-pointer hover:bg-accent"}
          onClick={() => setActiveFilter("trending")}
        >
          <TrendingUp className="h-3 w-3 mr-1" />
          🔥 Trending
        </Badge>
      </div>

      {/* Posts Feed */}
      <div className="space-y-6">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>Nenhum post encontrado. Seja o primeiro a postar!</p>
          </div>
        ) : (
          posts.map((post) => (
            <PostCard key={post.id} {...post} />
          ))
        )}
      </div>

      {/* Load More Button */}
      {hasMorePosts && !loading && (
        <div className="flex justify-center pt-8">
          <Button
            onClick={loadMorePosts}
            variant="outline"
            className="border-gaming-neon-blue/50 text-gaming-neon-blue hover:bg-gaming-neon-blue/10 hover:border-gaming-neon-blue transition-all duration-300"
          >
            <ChevronDown className="h-4 w-4 mr-2" />
            Carregar mais posts
          </Button>
        </div>
      )}

      {/* End of feed indicator */}
      {!hasMorePosts && posts.length > 0 && (
        <div className="flex justify-center pt-8">
          <div className="text-center">
            <div className="w-full max-w-sm h-px bg-gradient-neon mb-4"></div>
            <p className="text-xs text-muted-foreground">Você viu todos os posts disponíveis</p>
          </div>
        </div>
      )}

      {/* Create Event Modal */}
      <CreateEventModal
        isOpen={showCreateEventModal}
        onClose={() => setShowCreateEventModal(false)}
        onEventCreated={() => {
          // Refresh events list automatically via real-time subscription
        }}
      />
    </div>
  );
}