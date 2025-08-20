import { useEffect, useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { RightSidebar } from "@/components/RightSidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { PostCard } from "@/components/PostCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useSavedPosts } from "@/hooks/useSavedPosts";
import { 
  Bookmark, 
  MessageCircle, 
  Users, 
  Link,
  Filter,
  Trash2,
  MoreHorizontal,
  ExternalLink
} from "lucide-react";

// Empty arrays - we now use real data from useSavedPosts
const savedComments: any[] = [];
const savedGroups: any[] = [];
const savedLinks: any[] = [];

const categories = [
  { label: "Todos", value: "all", icon: Bookmark, count: 12 },
  { label: "Posts", value: "posts", icon: MessageCircle, count: 6 },
  { label: "Comentários", value: "comments", icon: MessageCircle, count: 3 },
  { label: "Grupos", value: "groups", icon: Users, count: 2 },
  { label: "Links", value: "links", icon: Link, count: 2 }
];

export default function Saved() {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { toast } = useToast();
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [posts, setPosts] = useState<any[]>([]);
  const [comments, setComments] = useState(savedComments);
  const [groups, setGroups] = useState(savedGroups);
  const [links, setLinks] = useState(savedLinks);

  // Real data: saved posts from Supabase
  const { items, loading, unsave } = useSavedPosts();

  const mappedPosts = useMemo(() => items.map((it) => ({
    id: it.post?.id,
    authorUserId: it.post?.user_id,
    author: {
      name: it.author?.display_name || "Usuário",
      avatar: it.author?.avatar_url || (it.author?.display_name?.charAt(0).toUpperCase() || "U"),
      level: it.author?.gamification_level || 1,
    },
    content: {
      text: it.post?.content_text || "",
      image: it.post?.content_image || undefined,
      videoUrl: it.post?.content_video_url || undefined,
      embedUrl: it.post?.content_embed_url || undefined,
      type: (it.post?.content_type as any) || "text",
    },
    engagement: {
      likes: it.post?.likes_count || 0,
      comments: it.post?.comments_count || 0,
      shares: it.post?.shares_count || 0,
      isLiked: false,
      isBookmarked: true,
    },
    timestamp: new Date(it.post?.created_at || Date.now()).toISOString(),
    group: it.post?.group_name || undefined,
    savedAt: new Date(it.saved_at).toLocaleDateString('pt-BR')
  })), [items]);

  useEffect(() => {
    setPosts(mappedPosts as any);
  }, [mappedPosts]);

  const handleClearAll = async () => {
    const ids = items.map((i) => i.post_id);
    await Promise.all(ids.map((id) => unsave(id)));
    toast({
      title: "Conteúdo removido",
      description: "Todos os itens salvos foram removidos com sucesso.",
    });
  };

  const handleRemovePost = async (postId: string | undefined, index: number) => {
    if (postId) {
      await unsave(postId);
    }
    // Optimistic UI update
    setPosts((prev) => prev.filter((_, i) => i !== index));
    toast({
      title: "Post removido",
      description: "O post foi removido dos seus salvos.",
    });
  };

  const handleRemoveComment = (id: number) => {
    setComments(comments.filter((c) => c.id !== id));
    toast({
      title: "Comentário removido",
      description: "O comentário foi removido dos seus salvos.",
    });
  };

  const handleRemoveGroup = (id: number) => {
    setGroups(groups.filter((g) => g.id !== id));
    toast({
      title: "Grupo removido",
      description: "O grupo foi removido dos seus favoritos.",
    });
  };

  const handleRemoveLink = (id: number) => {
    setLinks(links.filter((l) => l.id !== id));
    toast({
      title: "Link removido",
      description: "O link foi removido dos seus salvos.",
    });
  };

  const totalItems = posts.length + comments.length + groups.length + links.length;

  const updatedCategories = [
    { label: "Todos", value: "all", icon: Bookmark, count: totalItems },
    { label: "Posts", value: "posts", icon: MessageCircle, count: posts.length },
    { label: "Comentários", value: "comments", icon: MessageCircle, count: comments.length },
    { label: "Grupos", value: "groups", icon: Users, count: groups.length },
    { label: "Links", value: "links", icon: Link, count: links.length }
  ];

  const shouldShowSection = (type: string) => {
    return activeFilter === "all" || activeFilter === type;
  };

  const hasAnyContent = totalItems > 0;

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
                  <Bookmark className="h-8 w-8 text-gaming-neon-purple" />
                  Conteúdo Salvo
                </h1>
                <p className="text-muted-foreground mt-2">
                  Todos os seus posts, comentários e links favoritos
                </p>
              </div>
              {hasAnyContent && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-red">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Limpar Tudo
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="bg-gaming-surface border-gaming-accent">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Confirmar limpeza</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tem certeza de que deseja remover todos os itens salvos? Esta ação não pode ser desfeita.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={handleClearAll} className="bg-destructive hover:bg-destructive/90">
                        Limpar Tudo
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>

            {hasAnyContent ? (
              <>
                {/* Category Filters */}
                <div className="overflow-x-auto">
                  <div className="flex gap-2 pb-2 min-w-fit">
                    {updatedCategories.map((category) => (
                      <Button
                        key={category.value}
                        variant={category.value === activeFilter ? "default" : "outline"}
                        className={
                          category.value === activeFilter 
                            ? "bg-gradient-gaming border border-gaming-neon-purple/30 hover:border-gaming-neon-purple"
                            : "bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue"
                        }
                        size="sm"
                        onClick={() => setActiveFilter(category.value)}
                      >
                        <category.icon className="h-4 w-4 mr-2" />
                        {category.label}
                        <Badge variant="secondary" className="ml-2">
                          {category.count}
                        </Badge>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Saved Posts */}
                {shouldShowSection("posts") && posts.length > 0 && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <MessageCircle className="h-5 w-5 text-gaming-neon-blue" />
                      Posts Salvos
                    </h3>
                    
                    {posts.map((post, index) => (
                      <div key={index} className="relative">
                        <div className="absolute top-4 right-4 z-10">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 bg-gaming-surface/80 hover:bg-gaming-surface"
                            onClick={() => post.id && window.open(`/post/${post.id}`, '_blank')}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                        <PostCard {...post} />
                        <div className="flex items-center justify-between mt-2 px-4 py-2 bg-gaming-dark/30 rounded-b-lg">
                          <Badge variant="outline" className="text-xs">
                            Salvo {post.savedAt}
                          </Badge>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-gaming-neon-red hover:text-red-400"
                            onClick={() => handleRemovePost(post.id, index)}
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            Remover
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Saved Comments */}
                {shouldShowSection("comments") && comments.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <MessageCircle className="h-5 w-5 text-gaming-neon-green" />
                      Comentários Salvos
                    </h3>
                    
                    {comments.map((comment) => (
                      <Card key={comment.id} className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue/50 transition-all duration-300">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-semibold text-gaming-neon-blue">{comment.author.name}</span>
                                <span className="text-sm text-muted-foreground">comentou em</span>
                                <Button 
                                  variant="link" 
                                  className="p-0 h-auto font-medium text-foreground hover:text-gaming-neon-blue"
                                  onClick={() => window.open(`/post/${comment.id}`, '_blank')}
                                >
                                  {comment.post}
                                </Button>
                              </div>
                              <p className="text-sm">{comment.content}</p>
                              <div className="flex items-center justify-between mt-3">
                                <Badge variant="outline" className="text-xs">
                                  Salvo {comment.savedAt}
                                </Badge>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-gaming-neon-red hover:text-red-400"
                                  onClick={() => handleRemoveComment(comment.id)}
                                >
                                  <Trash2 className="h-3 w-3 mr-1" />
                                  Remover
                                </Button>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {/* Saved Groups & Links Grid */}
                {(shouldShowSection("groups") || shouldShowSection("links")) && (groups.length > 0 || links.length > 0) && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* Saved Groups */}
                    {shouldShowSection("groups") && groups.length > 0 && (
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                          <Users className="h-5 w-5 text-gaming-neon-purple" />
                          Grupos Favoritos
                        </h3>
                        
                        {groups.map((group) => (
                          <Card key={group.id} className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue/50 transition-all duration-300">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <Button 
                                    variant="link" 
                                    className="p-0 h-auto font-semibold text-foreground hover:text-gaming-neon-purple"
                                    onClick={() => window.open(`/groups/${group.id}`, '_blank')}
                                  >
                                    {group.name}
                                  </Button>
                                  <p className="text-sm text-muted-foreground">
                                    {group.members.toLocaleString()} membros
                                  </p>
                                  <Badge variant="outline" className="text-xs mt-1">
                                    Salvo {group.savedAt}
                                  </Badge>
                                </div>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-gaming-neon-red hover:text-red-400"
                                  onClick={() => handleRemoveGroup(group.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}

                    {/* Saved Links */}
                    {shouldShowSection("links") && links.length > 0 && (
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                          <Link className="h-5 w-5 text-gaming-neon-gold" />
                          Links Salvos
                        </h3>
                        
                        {links.map((link) => (
                          <Card key={link.id} className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue/50 transition-all duration-300">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div className="min-w-0 flex-1">
                                  <Button 
                                    variant="link" 
                                    className="p-0 h-auto font-semibold text-foreground hover:text-gaming-neon-gold truncate"
                                    onClick={() => window.open(link.url, '_blank')}
                                  >
                                    {link.title}
                                  </Button>
                                  <p className="text-sm text-gaming-neon-blue truncate">
                                    {link.url}
                                  </p>
                                  <Badge variant="outline" className="text-xs mt-1">
                                    Salvo {link.savedAt}
                                  </Badge>
                                </div>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-gaming-neon-red hover:text-red-400 ml-2"
                                  onClick={() => handleRemoveLink(link.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Load More */}
                {hasAnyContent && (
                  <div className="flex justify-center pt-8">
                    <Button variant="outline" className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue">
                      <Bookmark className="h-4 w-4 mr-2" />
                      Carregar Mais Conteúdo
                    </Button>
                  </div>
                )}
              </>
            ) : (
              /* Empty State */
              <div className="text-center py-16">
                <div className="flex flex-col items-center gap-4">
                  <Bookmark className="h-16 w-16 text-muted-foreground/50" />
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Você não possui itens salvos no momento</h3>
                    <p className="text-muted-foreground">
                      Comece salvando posts, comentários, grupos e links que considera importantes
                    </p>
                  </div>
                  <Button variant="outline" className="mt-4 bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue">
                    Explorar Conteúdo
                  </Button>
                </div>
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
                    <Bookmark className="h-8 w-8 text-gaming-neon-purple" />
                    Conteúdo Salvo
                  </h1>
                  <p className="text-muted-foreground mt-2">
                    Todos os seus posts, comentários e links favoritos
                  </p>
                </div>
                {hasAnyContent && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-red">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Limpar Tudo
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="bg-gaming-surface border-gaming-accent">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirmar limpeza</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza de que deseja remover todos os itens salvos? Esta ação não pode ser desfeita.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleClearAll} className="bg-destructive hover:bg-destructive/90">
                          Limpar Tudo
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>

              {hasAnyContent ? (
                <>
                  {/* Category Filters */}
                  <div className="overflow-x-auto">
                    <div className="flex gap-2 pb-2 min-w-fit">
                      {updatedCategories.map((category) => (
                        <Button
                          key={category.value}
                          variant={category.value === activeFilter ? "default" : "outline"}
                          className={
                            category.value === activeFilter 
                              ? "bg-gradient-gaming border border-gaming-neon-purple/30 hover:border-gaming-neon-purple"
                              : "bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue"
                          }
                          size="sm"
                          onClick={() => setActiveFilter(category.value)}
                        >
                          <category.icon className="h-4 w-4 mr-2" />
                          {category.label}
                          <Badge variant="secondary" className="ml-2">
                            {category.count}
                          </Badge>
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Saved Posts */}
                  {shouldShowSection("posts") && posts.length > 0 && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <MessageCircle className="h-5 w-5 text-gaming-neon-blue" />
                        Posts Salvos
                      </h3>
                      {posts.map((post, index) => (
                        <div key={index} className="relative">
                          <div className="absolute top-4 right-4 z-10">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 bg-gaming-surface/80 hover:bg-gaming-surface"
                              onClick={() => post.id && window.open(`/post/${post.id}`, '_blank')}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </div>
                          <PostCard {...post} />
                          <div className="flex items-center justify-between mt-2 px-4 py-2 bg-gaming-dark/30 rounded-b-lg">
                            <Badge variant="outline" className="text-xs">
                              Salvo {post.savedAt}
                            </Badge>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-gaming-neon-red hover:text-red-400"
                              onClick={() => handleRemovePost(post.id, index)}
                            >
                              <Trash2 className="h-3 w-3 mr-1" />
                              Remover
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Saved Comments */}
                  {shouldShowSection("comments") && comments.length > 0 && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <MessageCircle className="h-5 w-5 text-gaming-neon-green" />
                        Comentários Salvos
                      </h3>
                      {comments.map((comment) => (
                        <Card key={comment.id} className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue/50 transition-all duration-300">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="font-semibold text-gaming-neon-blue">{comment.author.name}</span>
                                  <span className="text-sm text-muted-foreground">comentou em</span>
                                  <Button 
                                    variant="link" 
                                    className="p-0 h-auto font-medium text-foreground hover:text-gaming-neon-blue"
                                    onClick={() => window.open(`/post/${comment.id}`, '_blank')}
                                  >
                                    {comment.post}
                                  </Button>
                                </div>
                                <p className="text-sm">{comment.content}</p>
                                <div className="flex items-center justify-between mt-3">
                                  <Badge variant="outline" className="text-xs">
                                    Salvo {comment.savedAt}
                                  </Badge>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="text-gaming-neon-red hover:text-red-400"
                                    onClick={() => handleRemoveComment(comment.id)}
                                  >
                                    <Trash2 className="h-3 w-3 mr-1" />
                                    Remover
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {/* Saved Groups & Links Grid */}
                  {(shouldShowSection("groups") || shouldShowSection("links")) && (groups.length > 0 || links.length > 0) && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Saved Groups */}
                      {shouldShowSection("groups") && groups.length > 0 && (
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold flex items-center gap-2">
                            <Users className="h-5 w-5 text-gaming-neon-purple" />
                            Grupos Favoritos
                          </h3>
                          {groups.map((group) => (
                            <Card key={group.id} className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue/50 transition-all duration-300">
                              <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <Button 
                                      variant="link" 
                                      className="p-0 h-auto font-semibold text-foreground hover:text-gaming-neon-purple"
                                      onClick={() => window.open(`/groups/${group.id}`, '_blank')}
                                    >
                                      {group.name}
                                    </Button>
                                    <p className="text-sm text-muted-foreground">
                                      {group.members.toLocaleString()} membros
                                    </p>
                                    <Badge variant="outline" className="text-xs mt-1">
                                      Salvo {group.savedAt}
                                    </Badge>
                                  </div>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="text-gaming-neon-red hover:text-red-400"
                                    onClick={() => handleRemoveGroup(group.id)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}

                      {/* Saved Links */}
                      {shouldShowSection("links") && links.length > 0 && (
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold flex items-center gap-2">
                            <Link className="h-5 w-5 text-gaming-neon-gold" />
                            Links Salvos
                          </h3>
                          {links.map((link) => (
                            <Card key={link.id} className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue/50 transition-all duration-300">
                              <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                  <div className="min-w-0 flex-1">
                                    <Button 
                                      variant="link" 
                                      className="p-0 h-auto font-semibold text-foreground hover:text-gaming-neon-gold truncate"
                                      onClick={() => window.open(link.url, '_blank')}
                                    >
                                      {link.title}
                                    </Button>
                                    <p className="text-sm text-gaming-neon-blue truncate">
                                      {link.url}
                                    </p>
                                    <Badge variant="outline" className="text-xs mt-1">
                                      Salvo {link.savedAt}
                                    </Badge>
                                  </div>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="text-gaming-neon-red hover:text-red-400 ml-2"
                                    onClick={() => handleRemoveLink(link.id)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Load More */}
                  {hasAnyContent && (
                    <div className="flex justify-center pt-8">
                      <Button variant="outline" className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue">
                        <Bookmark className="h-4 w-4 mr-2" />
                        Carregar Mais Conteúdo
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                /* Empty State */
                <div className="text-center py-16">
                  <div className="flex flex-col items-center gap-4">
                    <Bookmark className="h-16 w-16 text-muted-foreground/50" />
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Você não possui itens salvos no momento</h3>
                      <p className="text-muted-foreground">
                        Comece salvando posts, comentários, grupos e links que considera importantes
                      </p>
                    </div>
                    <Button variant="outline" className="mt-4 bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue">
                      Explorar Conteúdo
                    </Button>
                  </div>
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