import { Users, UserPlus, CreditCard, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminHubMetrics } from "@/hooks/useAdminHubMetrics";
import { useState } from "react";
import { AdminUsersDrawer } from "./AdminUsersDrawer";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export function AdminHubDashboard() {
  const metrics = useAdminHubMetrics();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const cards = [
    {
      title: "Novos Hoje",
      value: metrics.newUsersToday,
      icon: UserPlus,
      color: "text-green-400",
    },
    {
      title: "Novos 7 dias",
      value: metrics.newUsers7d,
      icon: Users,
      color: "text-blue-400",
    },
    {
      title: "Assinaturas Ativas",
      value: metrics.activeSubscriptions,
      icon: CreditCard,
      color: "text-amber-400",
    },
    {
      title: "Total Usuários",
      value: metrics.totalUsers,
      icon: Clock,
      color: "text-purple-400",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Visão geral da plataforma
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} className="bg-card border-border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">{card.title}</p>
                    {metrics.isLoading ? (
                      <Skeleton className="h-8 w-16 mt-1" />
                    ) : (
                      <p className="text-2xl font-bold text-foreground mt-1">
                        {card.value}
                      </p>
                    )}
                  </div>
                  <Icon className={`h-8 w-8 ${card.color} opacity-60`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Users */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base text-foreground">
              Últimos Usuários Cadastrados
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDrawerOpen(true)}
            >
              Ver Todos
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {metrics.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {metrics.recentUsers.map((user) => (
                <div
                  key={user.user_id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <Avatar className="h-8 w-8">
                    {user.avatar_url ? (
                      <AvatarImage src={user.avatar_url} />
                    ) : null}
                    <AvatarFallback className="bg-primary/20 text-primary text-xs">
                      {(user.display_name || "U").charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {user.display_name || "Sem nome"}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground shrink-0">
                    {format(new Date(user.created_at), "dd/MM/yyyy", {
                      locale: ptBR,
                    })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Drawer for all users */}
      <AdminUsersDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
