import { useState } from "react";
import { Bookmark, Search, Trash2, Filter, FileText, MessageSquare, Users, Link as LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { useToast } from "@/hooks/use-toast";

export default function UserSaved() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const mockSavedItems = {
    posts: [
      { id: 1, title: "Como configurar um ambiente de desenvolvimento React", author: "João Silva", date: "2 dias atrás", type: "post" },
      { id: 2, title: "Dicas de performance para aplicações web", author: "Maria Santos", date: "5 dias atrás", type: "post" },
      { id: 3, title: "Novidades do React 18", author: "Pedro Costa", date: "1 semana atrás", type: "post" }
    ],
    comments: [
      { id: 4, content: "Excelente explicação sobre hooks! Muito útil para iniciantes.", author: "Ana Oliveira", post: "React Hooks Explicados", date: "3 dias atrás", type: "comment" },
      { id: 5, content: "Ótima dica sobre otimização. Consegui reduzir o tempo de carregamento em 50%.", author: "Carlos Lima", post: "Performance Web", date: "1 semana atrás", type: "comment" }
    ],
    groups: [
      { id: 6, name: "React Developers", members: 1200, description: "Comunidade para desenvolvedores React", type: "group" },
      { id: 7, name: "Gaming Tech", members: 850, description: "Discussões sobre tecnologia em games", type: "group" },
      { id: 8, name: "Open Source Brasil", members: 2100, description: "Projetos open source brasileiros", type: "group" }
    ],
    links: [
      { id: 9, title: "React Documentation", url: "https://react.dev", description: "Documentação oficial do React", date: "4 dias atrás", type: "link" },
      { id: 10, title: "TypeScript Handbook", url: "https://typescriptlang.org", description: "Guia completo do TypeScript", date: "1 semana atrás", type: "link" }
    ]
  };

  const allItems = [
    ...mockSavedItems.posts,
    ...mockSavedItems.comments,
    ...mockSavedItems.groups,
    ...mockSavedItems.links
  ].sort((a, b) => new Date((b as any).date || '').getTime() - new Date((a as any).date || '').getTime());

  const getFilteredItems = (items: any[]) => {
    return items.filter(item => 
      item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.content?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const handleClearAll = () => {
    toast({
      title: "Itens removidos",
      description: "Todos os itens salvos foram removidos com sucesso.",
    });
  };

  const handleRemoveItem = (id: number, type: string) => {
    toast({
      title: "Item removido",
      description: `${type === 'post' ? 'Post' : type === 'comment' ? 'Comentário' : type === 'group' ? 'Grupo' : 'Link'} removido dos salvos.`,
    });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'post': return <FileText className="h-4 w-4" />;
      case 'comment': return <MessageSquare className="h-4 w-4" />;
      case 'group': return <Users className="h-4 w-4" />;
      case 'link': return <LinkIcon className="h-4 w-4" />;
      default: return <Bookmark className="h-4 w-4" />;
    }
  };

  const getTypeName = (type: string) => {
    switch (type) {
      case 'post': return 'Post';
      case 'comment': return 'Comentário';
      case 'group': return 'Grupo';
      case 'link': return 'Link';
      default: return 'Item';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 lg:ml-64">
          <div className="container mx-auto px-4 py-6 max-w-4xl">
            <div className="mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                    <Bookmark className="h-8 w-8" />
                    Salvos
                  </h1>
                  <p className="text-muted-foreground mt-2">Seus conteúdos salvos para consulta posterior</p>
                </div>
                
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" className="self-start sm:self-auto">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Limpar Tudo
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Limpar todos os salvos</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tem certeza que deseja remover todos os itens salvos? Esta ação não pode ser desfeita.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={handleClearAll}>Limpar Tudo</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>

              {/* Search Bar */}
              <div className="relative mt-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Buscar nos salvos..." 
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
                <TabsTrigger value="all">Todos ({allItems.length})</TabsTrigger>
                <TabsTrigger value="posts">Posts ({mockSavedItems.posts.length})</TabsTrigger>
                <TabsTrigger value="comments">Comentários ({mockSavedItems.comments.length})</TabsTrigger>
                <TabsTrigger value="groups">Espaços ({mockSavedItems.groups.length})</TabsTrigger>
                <TabsTrigger value="links">Links ({mockSavedItems.links.length})</TabsTrigger>
              </TabsList>
              
              <TabsContent value="all" className="mt-6">
                <div className="space-y-4">
                  {getFilteredItems(allItems).length === 0 ? (
                    <Card>
                      <CardContent className="p-8 text-center">
                        <Bookmark className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">Nenhum item salvo encontrado</p>
                      </CardContent>
                    </Card>
                  ) : (
                    getFilteredItems(allItems).map((item) => (
                      <Card key={item.id} className="hover:bg-gaming-surface/50 transition-colors">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                {getTypeIcon(item.type)}
                                <Badge variant="secondary">{getTypeName(item.type)}</Badge>
                                {item.date && <span className="text-xs text-muted-foreground">{item.date}</span>}
                              </div>
                              <h3 className="font-medium text-foreground mb-1">
                                {item.title || item.name || item.content}
                              </h3>
                              {item.author && (
                                <p className="text-sm text-muted-foreground">por {item.author}</p>
                              )}
                              {item.description && (
                                <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                              )}
                              {item.members && (
                                <p className="text-sm text-muted-foreground mt-1">{item.members.toLocaleString()} membros</p>
                              )}
                            </div>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleRemoveItem(item.id, item.type)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="posts" className="mt-6">
                <div className="space-y-4">
                  {getFilteredItems(mockSavedItems.posts).map((post) => (
                    <Card key={post.id} className="hover:bg-gaming-surface/50 transition-colors cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <FileText className="h-4 w-4" />
                              <span className="text-xs text-muted-foreground">{post.date}</span>
                            </div>
                            <h3 className="font-medium text-foreground mb-1">{post.title}</h3>
                            <p className="text-sm text-muted-foreground">por {post.author}</p>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleRemoveItem(post.id, post.type)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="comments" className="mt-6">
                <div className="space-y-4">
                  {getFilteredItems(mockSavedItems.comments).map((comment) => (
                    <Card key={comment.id} className="hover:bg-gaming-surface/50 transition-colors cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <MessageSquare className="h-4 w-4" />
                              <span className="text-xs text-muted-foreground">{comment.date}</span>
                            </div>
                            <p className="text-foreground mb-2">"{comment.content}"</p>
                            <p className="text-sm text-muted-foreground">por {comment.author} em "{comment.post}"</p>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleRemoveItem(comment.id, comment.type)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="groups" className="mt-6">
                <div className="grid gap-4 md:grid-cols-2">
                  {getFilteredItems(mockSavedItems.groups).map((group) => (
                    <Card key={group.id} className="hover:bg-gaming-surface/50 transition-colors cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Users className="h-4 w-4" />
                            </div>
                            <h3 className="font-medium text-foreground mb-1">{group.name}</h3>
                            <p className="text-sm text-muted-foreground mb-1">{group.description}</p>
                            <p className="text-xs text-muted-foreground">{group.members.toLocaleString()} membros</p>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleRemoveItem(group.id, group.type)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="links" className="mt-6">
                <div className="space-y-4">
                  {getFilteredItems(mockSavedItems.links).map((link) => (
                    <Card key={link.id} className="hover:bg-gaming-surface/50 transition-colors cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <LinkIcon className="h-4 w-4" />
                              <span className="text-xs text-muted-foreground">{link.date}</span>
                            </div>
                            <h3 className="font-medium text-foreground mb-1">{link.title}</h3>
                            <p className="text-sm text-muted-foreground mb-1">{link.description}</p>
                            <p className="text-xs text-gaming-neon-blue">{link.url}</p>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleRemoveItem(link.id, link.type)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}