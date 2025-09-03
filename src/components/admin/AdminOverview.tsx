import { Users, MessageSquare, BarChart3, Flag, TrendingUp, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function AdminOverview() {
  const stats = {
    totalUsers: 2847,
    activeUsers: 1654,
    totalGroups: 142,
    pendingReports: 8,
    newPostsToday: 89,
    serverStatus: "online",
    weeklyGrowth: 12.5,
    monthlyPosts: 2456
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeUsers.toLocaleString()} ativos hoje
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Espaços Ativos</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalGroups}</div>
            <p className="text-xs text-muted-foreground">+12 este mês</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Posts Hoje</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.newPostsToday}</div>
            <p className="text-xs text-muted-foreground">+23% comparado a ontem</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Relatórios</CardTitle>
            <Flag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">{stats.pendingReports}</div>
            <p className="text-xs text-muted-foreground">Pendentes</p>
          </CardContent>
        </Card>
      </div>

      {/* Activity Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Atividade Recente
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Crescimento semanal</span>
              <Badge variant="secondary">+{stats.weeklyGrowth}%</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Posts este mês</span>
              <span className="text-sm font-medium">{stats.monthlyPosts}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Status do servidor</span>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500"></div>
                <span className="text-sm text-green-600 capitalize">{stats.serverStatus}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Ações Rápidas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm text-muted-foreground">
              Últimas atividades administrativas:
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Usuário promovido</span>
                <span className="text-muted-foreground">2h atrás</span>
              </div>
              <div className="flex justify-between">
                <span>Espaço criado</span>
                <span className="text-muted-foreground">5h atrás</span>
              </div>
              <div className="flex justify-between">
                <span>Post moderado</span>
                <span className="text-muted-foreground">1d atrás</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Estatísticas da Comunidade</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 bg-gaming-surface/30 rounded-lg flex items-center justify-center border-2 border-dashed border-border">
            <div className="text-center">
              <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Gráficos de atividade serão exibidos aqui</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}