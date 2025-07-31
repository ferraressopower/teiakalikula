import { useState } from "react";
import { Edit, MapPin, Calendar, Users, FileText, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { useUserPermissions } from "@/hooks/useUserPermissions";

export default function Profile() {
  const { user } = useUserPermissions();
  const [activeTab, setActiveTab] = useState("posts");

  const mockUserData = {
    bio: "Desenvolvedor apaixonado por tecnologia e gaming. Sempre em busca de novos desafios!",
    location: "São Paulo, Brasil",
    joinDate: "Março 2023",
    postsCount: 127,
    groupsCount: 15,
    conquestsCount: 8,
    recentPosts: [
      { id: 1, title: "Como configurar um ambiente de desenvolvimento React", date: "2 dias atrás", likes: 24 },
      { id: 2, title: "Dicas de performance para aplicações web", date: "5 dias atrás", likes: 18 },
      { id: 3, title: "Novidades do React 18", date: "1 semana atrás", likes: 32 }
    ],
    groups: [
      { id: 1, name: "React Developers", members: 1200, role: "Membro" },
      { id: 2, name: "Gaming Tech", members: 850, role: "Moderador" },
      { id: 3, name: "Open Source Brasil", members: 2100, role: "Membro" }
    ]
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 lg:ml-64">
          <div className="container mx-auto px-4 py-6 max-w-4xl">
            {/* Profile Header */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src="" alt={user.name} />
                    <AvatarFallback className="bg-gradient-primary text-primary-foreground text-2xl font-medium">
                      {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <h1 className="text-2xl font-bold text-foreground">{user.name}</h1>
                        <p className="text-muted-foreground">{user.email}</p>
                      </div>
                      <Button className="self-start sm:self-auto">
                        <Edit className="mr-2 h-4 w-4" />
                        Editar Perfil
                      </Button>
                    </div>
                    
                    <p className="text-foreground">{mockUserData.bio}</p>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {mockUserData.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Entrou em {mockUserData.joinDate}
                      </div>
                    </div>
                    
                    <div className="flex gap-6 text-sm">
                      <div className="flex items-center gap-1">
                        <FileText className="h-4 w-4" />
                        <span className="font-medium">{mockUserData.postsCount}</span> Posts
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span className="font-medium">{mockUserData.groupsCount}</span> Grupos
                      </div>
                      <div className="flex items-center gap-1">
                        <Trophy className="h-4 w-4" />
                        <span className="font-medium">{mockUserData.conquestsCount}</span> Conquistas
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Profile Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:grid-cols-3">
                <TabsTrigger value="posts">Posts Recentes</TabsTrigger>
                <TabsTrigger value="groups">Grupos</TabsTrigger>
                <TabsTrigger value="achievements">Conquistas</TabsTrigger>
              </TabsList>
              
              <TabsContent value="posts" className="mt-6">
                <div className="space-y-4">
                  {mockUserData.recentPosts.map((post) => (
                    <Card key={post.id} className="hover:bg-gaming-surface/50 transition-colors cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-medium text-foreground mb-1">{post.title}</h3>
                            <p className="text-sm text-muted-foreground">{post.date}</p>
                          </div>
                          <Badge variant="secondary">{post.likes} likes</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="groups" className="mt-6">
                <div className="grid gap-4 md:grid-cols-2">
                  {mockUserData.groups.map((group) => (
                    <Card key={group.id} className="hover:bg-gaming-surface/50 transition-colors cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-medium text-foreground">{group.name}</h3>
                          <Badge variant={group.role === "Moderador" ? "default" : "secondary"}>
                            {group.role}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {group.members.toLocaleString()} membros
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="achievements" className="mt-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: mockUserData.conquestsCount }).map((_, i) => (
                    <Card key={i} className="text-center">
                      <CardContent className="p-4">
                        <div className="h-12 w-12 rounded-full bg-gradient-primary mx-auto mb-3 flex items-center justify-center">
                          <Trophy className="h-6 w-6 text-primary-foreground" />
                        </div>
                        <h3 className="font-medium text-foreground mb-1">Conquista {i + 1}</h3>
                        <p className="text-sm text-muted-foreground">Descrição da conquista alcançada</p>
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