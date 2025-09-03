import { Search, Filter, Flag, Eye, Trash2, MessageSquare, Heart, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const mockPosts = [
  {
    id: "1",
    content: "Acabei de lançar um novo projeto! Gostaria da opinião de vocês...",
    author: "João Silva",
    authorAvatar: "/placeholder.svg",
    group: "Desenvolvedores",
    likes: 24,
    comments: 8,
    createdAt: "2024-01-20T10:30:00Z",
    status: "active",
    reports: 0
  },
  {
    id: "2",
    content: "Alguém sabe como resolver esse erro no React?",
    author: "Maria Santos",
    authorAvatar: "/placeholder.svg", 
    group: "Desenvolvedores",
    likes: 12,
    comments: 15,
    createdAt: "2024-01-20T09:15:00Z",
    status: "active",
    reports: 0
  },
  {
    id: "3",
    content: "Este post contém conteúdo inapropriado...",
    author: "Pedro Costa",
    authorAvatar: "/placeholder.svg",
    group: "Discussões Gerais",
    likes: 2,
    comments: 1,
    createdAt: "2024-01-20T08:00:00Z",
    status: "reported",
    reports: 3
  }
];

const reportedPosts = mockPosts.filter(post => post.reports > 0);

export function AdminPosts() {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (post: any) => {
    if (post.reports > 0) {
      return <Badge variant="destructive" className="gap-1">
        <Flag className="h-3 w-3" />
        {post.reports} denúncia(s)
      </Badge>;
    }
    return <Badge variant="secondary">Ativo</Badge>;
  };

  const PostCard = ({ post }: { post: any }) => (
    <div className="p-4 border border-border rounded-lg space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={post.authorAvatar} />
            <AvatarFallback>{post.author.slice(0, 2)}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">{post.author}</span>
              <span className="text-muted-foreground text-xs">em {post.group}</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              {formatDate(post.createdAt)}
            </div>
          </div>
        </div>
        {getStatusBadge(post)}
      </div>
      
      <p className="text-sm">{post.content}</p>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Heart className="h-4 w-4" />
            {post.likes}
          </div>
          <div className="flex items-center gap-1">
            <MessageSquare className="h-4 w-4" />
            {post.comments}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm">
            <Eye className="h-4 w-4" />
          </Button>
          {post.reports > 0 && (
            <Button variant="ghost" size="sm" className="text-orange-600">
              <Flag className="h-4 w-4" />
            </Button>
          )}
          <Button variant="ghost" size="sm" className="text-red-600">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Monitorar Postagens</h2>
        <p className="text-muted-foreground">Gerencie e modere o conteúdo da comunidade</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{mockPosts.length}</div>
            <p className="text-sm text-muted-foreground">Total de Posts</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-500">{reportedPosts.length}</div>
            <p className="text-sm text-muted-foreground">Posts Denunciados</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {mockPosts.reduce((acc, post) => acc + post.likes, 0)}
            </div>
            <p className="text-sm text-muted-foreground">Total de Curtidas</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {mockPosts.reduce((acc, post) => acc + post.comments, 0)}
            </div>
            <p className="text-sm text-muted-foreground">Total de Comentários</p>
          </CardContent>
        </Card>
      </div>

      {/* Content */}
      <Tabs defaultValue="all" className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <TabsList>
            <TabsTrigger value="all">Todos os Posts</TabsTrigger>
            <TabsTrigger value="reported" className="gap-2">
              <Flag className="h-4 w-4" />
              Denunciados ({reportedPosts.length})
            </TabsTrigger>
          </TabsList>
          
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Buscar posts..." 
                className="pl-9 w-64"
              />
            </div>
            <Select>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Espaço" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="geral">Geral</SelectItem>
                <SelectItem value="dev">Desenvolvedores</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value="all" className="space-y-4">
          {mockPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </TabsContent>

        <TabsContent value="reported" className="space-y-4">
          {reportedPosts.length > 0 ? (
            reportedPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Flag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nenhum post denunciado no momento</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}