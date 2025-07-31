import { Trophy, Star, Medal, Award, TrendingUp, Settings } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const topUsers = [
  {
    id: "1",
    name: "João Silva",
    avatar: "/placeholder.svg",
    points: 2847,
    level: 15,
    badges: ["Pioneiro", "Mentor", "Colaborador"],
    rank: 1
  },
  {
    id: "2",
    name: "Maria Santos", 
    avatar: "/placeholder.svg",
    points: 2156,
    level: 12,
    badges: ["Desenvolvedora", "Ajudante"],
    rank: 2
  },
  {
    id: "3",
    name: "Pedro Costa",
    avatar: "/placeholder.svg", 
    points: 1834,
    level: 10,
    badges: ["Ativo", "Comunicador"],
    rank: 3
  }
];

const achievements = [
  {
    id: "1",
    name: "Primeiro Post",
    description: "Publique seu primeiro post na comunidade",
    icon: "🎉",
    unlocked: 245,
    total: 500
  },
  {
    id: "2",
    name: "Colaborador",
    description: "Receba 50 curtidas em seus posts",
    icon: "👥", 
    unlocked: 89,
    total: 500
  },
  {
    id: "3",
    name: "Mentor",
    description: "Ajude outros membros com 25 respostas úteis",
    icon: "🎓",
    unlocked: 34,
    total: 500
  }
];

export function AdminGamification() {
  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />;
      default:
        return <Star className="h-5 w-5 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Sistema de Gamificação</h2>
          <p className="text-muted-foreground">Configure pontos, níveis e conquistas da comunidade</p>
        </div>
        <Button className="gap-2">
          <Settings className="h-4 w-4" />
          Configurar Sistema
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">500</div>
            <p className="text-sm text-muted-foreground">Usuários Ativos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">15.2k</div>
            <p className="text-sm text-muted-foreground">Pontos Distribuídos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">12</div>
            <p className="text-sm text-muted-foreground">Conquistas Ativas</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">368</div>
            <p className="text-sm text-muted-foreground">Badges Desbloqueadas</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="ranking" className="space-y-4">
        <TabsList>
          <TabsTrigger value="ranking">Ranking</TabsTrigger>
          <TabsTrigger value="achievements">Conquistas</TabsTrigger>
          <TabsTrigger value="settings">Configurações</TabsTrigger>
        </TabsList>

        <TabsContent value="ranking" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Top Usuários
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topUsers.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        {getRankIcon(user.rank)}
                        <span className="font-bold text-lg">#{user.rank}</span>
                      </div>
                      <Avatar>
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback>{user.name.slice(0, 2)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-medium">{user.name}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>Nível {user.level}</span>
                          <span>•</span>
                          <span>{user.points.toLocaleString()} pontos</span>
                        </div>
                        <div className="flex gap-1 mt-1">
                          {user.badges.map((badge, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {badge}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Gerenciar
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Conquistas Disponíveis</h3>
            <Button>Nova Conquista</Button>
          </div>
          
          <div className="grid gap-4 md:grid-cols-2">
            {achievements.map((achievement) => (
              <Card key={achievement.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">{achievement.icon}</div>
                    <div className="flex-1">
                      <h4 className="font-medium">{achievement.name}</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        {achievement.description}
                      </p>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progresso</span>
                          <span>{achievement.unlocked}/{achievement.total}</span>
                        </div>
                        <Progress 
                          value={(achievement.unlocked / achievement.total) * 100} 
                          className="h-2"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configurações do Sistema</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 border border-dashed border-border rounded-lg text-center">
                <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-medium mb-2">Configurações de Pontuação</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Configure quantos pontos os usuários recebem por diferentes ações
                </p>
                <Button variant="outline">Configurar Pontos</Button>
              </div>
              
              <div className="p-4 border border-dashed border-border rounded-lg text-center">
                <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-medium mb-2">Níveis e Badges</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Defina os requisitos para cada nível e badge
                </p>
                <Button variant="outline">Gerenciar Níveis</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}