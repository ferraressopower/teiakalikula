import { PostCard } from "./PostCard";
import { CreatePost } from "./CreatePost";
import { QuizGallery } from "./QuizGallery";
import { EventsGallery } from "./EventsGallery";
import { AccessRestrictionMessage } from "./AccessRestrictionMessage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Flame, TrendingUp, Calendar, Brain, ChevronDown, Lock } from "lucide-react";
import { useState } from "react";
import { Post } from "@/contexts/PostContext";
import { usePosts } from "@/hooks/usePosts";
import { useSubscription } from "@/hooks/useSubscription";

export function MainFeed() {
  const { posts: allPosts, createPost, loading } = usePosts();
  const [activeFilter, setActiveFilter] = useState("recent");
  const [postsToShow, setPostsToShow] = useState(15);
  const { canAccessFeature } = useSubscription();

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
    const originalOrder = allPosts.map((p, idx) => ({ p, idx }));

    const pinned = originalOrder.filter(({ p }) => p.isPinned);
    const regular = originalOrder.filter(({ p }) => !p.isPinned);

    // Ordena fixados por ordem de fixação (mais recente primeiro)
    pinned.sort((a, b) => {
      const aTime = a.p.pinnedAt ? new Date(a.p.pinnedAt).getTime() : 0;
      const bTime = b.p.pinnedAt ? new Date(b.p.pinnedAt).getTime() : 0;
      return bTime - aTime;
    });

    // Ordena regulares por engajamento quando trending; mantém ordem original (created_at DESC) no filtro recent
    if (activeFilter === "trending") {
      regular.sort((a, b) => calculateEngagementScore(b.p) - calculateEngagementScore(a.p));
    } // recent: mantém ordem

    return [...pinned, ...regular].map(({ p }) => p);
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
      <Card className="bg-gradient-gaming border-primary/30">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Flame className="h-5 w-5 text-orange-500" />
            <span>Destaques da Semana</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="highlights" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-gaming-surface/50">
              <TabsTrigger value="highlights" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:border-primary">
                <Flame className="h-4 w-4 mr-2" />
                Eventos
              </TabsTrigger>
              <TabsTrigger 
                value="learning" 
                className={`data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:border-primary ${
                  !canAccessFeature('spaces') ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                disabled={!canAccessFeature('spaces')}
              >
                <Brain className="h-4 w-4 mr-2" />
                Aprendizado
                {!canAccessFeature('spaces') && <Lock className="h-3 w-3 ml-2" />}
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="highlights" className="mt-6">
              <EventsGallery />
            </TabsContent>
            
            <TabsContent value="learning" className="mt-6">
              {canAccessFeature('spaces') ? (
                <QuizGallery />
              ) : (
                <AccessRestrictionMessage 
                  feature="spaces"
                  title="Aprendizado Exclusivo"
                  description="O acesso aos quizzes de aprendizado é exclusivo para membros Pro."
                />
              )}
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
          className={activeFilter === "recent" ? "bg-primary text-primary-foreground cursor-pointer" : "cursor-pointer hover:bg-primary/20"}
          onClick={() => setActiveFilter("recent")}
        >
          <Calendar className="h-3 w-3 mr-1" />
          🕓 Recentes
        </Badge>
        <Badge 
          variant={activeFilter === "trending" ? "default" : "outline"}
          className={activeFilter === "trending" ? "bg-primary text-primary-foreground cursor-pointer" : "cursor-pointer hover:bg-primary/20"}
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
    </div>
  );
}
