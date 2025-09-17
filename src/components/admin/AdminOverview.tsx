import { useState, useEffect } from "react";
import { Users, MessageSquare, BarChart3, Flag, TrendingUp, Activity, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";

export function AdminOverview() {
  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    newUsersToday: 0,
    subscriptionRevenue: 2450,
    activeUsers: 0,
    totalPosts: 0,
    totalQuizzes: 0
  });
  const [topActiveUsers, setTopActiveUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
    fetchTopActiveUsers();
  }, []);

  const fetchMetrics = async () => {
    try {
      // Total users
      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      // New users today
      const today = new Date().toISOString().split('T')[0];
      const { count: newUsersToday } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', today);

      // Total posts
      const { count: totalPosts } = await supabase
        .from('posts')
        .select('*', { count: 'exact', head: true });

      // Total quizzes
      const { count: totalQuizzes } = await supabase
        .from('quizzes')
        .select('*', { count: 'exact', head: true });

      setMetrics({
        totalUsers: totalUsers || 0,
        newUsersToday: newUsersToday || 0,
        subscriptionRevenue: 2450,
        activeUsers: Math.floor((totalUsers || 0) * 0.3),
        totalPosts: totalPosts || 0,
        totalQuizzes: totalQuizzes || 0
      });
    } catch (error) {
      console.error('Error fetching metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTopActiveUsers = async () => {
    try {
      const { data: activities } = await supabase
        .from('activities')
        .select(`
          user_id,
          profiles(display_name, avatar_url)
        `)
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false });

      if (activities) {
        const userActivityCount = activities.reduce((acc: any, activity: any) => {
          const userId = activity.user_id;
          if (!acc[userId] && activity.profiles) {
            acc[userId] = {
              user_id: userId,
              display_name: activity.profiles.display_name,
              avatar_url: activity.profiles.avatar_url,
              activity_count: 0
            };
          }
          if (acc[userId]) acc[userId].activity_count++;
          return acc;
        }, {});

        const sortedUsers = Object.values(userActivityCount)
          .sort((a: any, b: any) => b.activity_count - a.activity_count)
          .slice(0, 5);

        setTopActiveUsers(sortedUsers);
      }
    } catch (error) {
      console.error('Error fetching top active users:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Receita de Assinaturas</CardTitle>
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-green-500 flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ {metrics.subscriptionRevenue}</div>
            <p className="text-xs text-muted-foreground">Meta: R$ 5.000 este mês</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Novos Usuários</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.newUsersToday}</div>
            <p className="text-xs text-muted-foreground">Hoje • Total: {metrics.totalUsers}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Posts Criados</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalPosts}</div>
            <p className="text-xs text-muted-foreground">Total de posts na comunidade</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Usuários Ativos</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.activeUsers}</div>
            <p className="text-xs text-muted-foreground">Ativos esta semana</p>
          </CardContent>
        </Card>
      </div>

      {/* Top Active Users */}
      <Card>
        <CardHeader>
          <CardTitle>Usuários Mais Ativos da Semana</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topActiveUsers.length > 0 ? (
              topActiveUsers.map((user, index) => (
                <div key={user.user_id} className="flex items-center gap-3 p-3 rounded-lg border">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{user.display_name}</p>
                    <p className="text-xs text-muted-foreground">{user.activity_count} atividades</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    <Activity className="w-3 h-3 mr-1" />
                    {user.activity_count}
                  </Badge>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                Nenhuma atividade encontrada esta semana
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}