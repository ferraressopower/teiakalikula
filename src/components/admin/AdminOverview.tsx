import { useState, useEffect } from "react";
import { Users, MessageSquare, DollarSign, Activity, TrendingUp, RefreshCw, Calendar, Home } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";

type TimeRange = 'today' | '7days' | '30days';

export function AdminOverview() {
  const [timeRange, setTimeRange] = useState<TimeRange>('7days');
  const [metrics, setMetrics] = useState({
    newSubscriptions: 0,
    mrr: 0,
    activeUsersToday: 0,
    usersOnline: 0,
    newMembersToday: 0,
    postsToday: 0,
    reportedPosts: 0,
    totalTrades: 0,
    totalUsers: 0,
    totalPosts: 0
  });
  const [topActiveUsers, setTopActiveUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMetrics();
    fetchTopActiveUsers();
  }, [timeRange]);

  const fetchMetrics = async () => {
    try {
      const now = new Date();
      const today = new Date(now.setHours(0, 0, 0, 0)).toISOString();
      
      let startDate: string;
      if (timeRange === 'today') {
        startDate = today;
      } else if (timeRange === '7days') {
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      } else {
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      }

      // Total users
      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      // Users online now (last_seen within 3 minutes)
      const threeMinutesAgo = new Date(Date.now() - 3 * 60 * 1000).toISOString();
      const { count: usersOnline } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gte('last_seen', threeMinutesAgo);

      // Active users today (last_seen today)
      const { count: activeUsersToday } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gte('last_seen', today);

      // New subscriptions
      const { count: newSubscriptions } = await supabase
        .from('subscriptions')
        .select('*', { count: 'exact', head: true })
        .neq('plan', 'free')
        .gte('created_at', startDate);

      // MRR calculation - valores corretos por plano
      const { data: activeSubscriptions } = await supabase
        .from('subscriptions')
        .select('plan')
        .eq('status', 'active')
        .neq('plan', 'free');

      let mrr = 0;
      if (activeSubscriptions) {
        activeSubscriptions.forEach(sub => {
          if (sub.plan === 'monthly') mrr += 19.90; // mensal = valor mensal
          else if (sub.plan === 'intermediate') mrr += 89.90 / 6; // intermediário (semestral) = valor / 6
          else if (sub.plan === 'premium') mrr += 149.90 / 12; // premium (anual) = valor / 12
        });
      }

      // New members today
      const { count: newMembersToday } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', today);

      // Total posts
      const { count: totalPosts } = await supabase
        .from('posts')
        .select('*', { count: 'exact', head: true });

      // Posts today
      const { count: postsToday } = await supabase
        .from('posts')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', today);

      // Reported posts - posts denunciados pendentes
      const { count: reportedPosts } = await supabase
        .from('reports')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

      // Total completed trades - contar chats com 2 confirmações
      const { data: completedTrades } = await supabase
        .from('trade_confirmations')
        .select('chat_id');

      // Agrupar por chat_id e contar quantos têm 2 confirmações
      const tradesByChat = (completedTrades || []).reduce((acc: Record<string, number>, conf) => {
        acc[conf.chat_id] = (acc[conf.chat_id] || 0) + 1;
        return acc;
      }, {});
      const totalTrades = Object.values(tradesByChat).filter(count => count >= 2).length;

      setMetrics({
        newSubscriptions: newSubscriptions || 0,
        mrr: Math.round(mrr),
        activeUsersToday: activeUsersToday || 0,
        usersOnline: usersOnline || 0,
        newMembersToday: newMembersToday || 0,
        postsToday: postsToday || 0,
        reportedPosts: reportedPosts || 0,
        totalTrades,
        totalUsers: totalUsers || 0,
        totalPosts: totalPosts || 0
      });
    } catch (error) {
      console.error('Error fetching metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTopActiveUsers = async () => {
    try {
      const lastWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

      // Buscar posts dos últimos 7 dias
      const { data: posts } = await supabase
        .from('posts')
        .select('user_id')
        .gte('created_at', lastWeek);

      // Buscar comentários dos últimos 7 dias
      const { data: comments } = await supabase
        .from('post_comments')
        .select('user_id')
        .gte('created_at', lastWeek);

      // Buscar likes dos últimos 7 dias
      const { data: likes } = await supabase
        .from('post_likes')
        .select('user_id')
        .gte('created_at', lastWeek);

      // Buscar quizzes completados dos últimos 7 dias
      const { data: quizzes } = await supabase
        .from('quiz_completions')
        .select('user_id')
        .gte('completed_at', lastWeek);

      // Contar atividades por usuário
      const userScores: Record<string, number> = {};
      
      (posts || []).forEach(p => {
        userScores[p.user_id] = (userScores[p.user_id] || 0) + 1;
      });
      
      (comments || []).forEach(c => {
        userScores[c.user_id] = (userScores[c.user_id] || 0) + 1;
      });
      
      (likes || []).forEach(l => {
        userScores[l.user_id] = (userScores[l.user_id] || 0) + 1;
      });
      
      (quizzes || []).forEach(q => {
        userScores[q.user_id] = (userScores[q.user_id] || 0) + 1;
      });

      // Ordenar e pegar top 3
      const topUserIds = Object.entries(userScores)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .map(([userId]) => userId);

      if (topUserIds.length > 0) {
        // Buscar perfis dos top usuários
        const { data: profiles } = await supabase
          .from('profiles')
          .select('user_id, display_name, avatar_url')
          .in('user_id', topUserIds);

        const topUsers = topUserIds.map(userId => {
          const profile = profiles?.find(p => p.user_id === userId);
          return {
            user_id: userId,
            display_name: profile?.display_name || 'Usuário',
            avatar_url: profile?.avatar_url,
            activity_count: userScores[userId]
          };
        });

        setTopActiveUsers(topUsers);
      }
    } catch (error) {
      console.error('Error fetching top active users:', error);
    }
  };

  const handleUserClick = (userId: string) => {
    navigate(`/profile?user=${userId}`);
  };

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/')}
            className="gap-2"
          >
            <Home className="h-4 w-4" />
            Voltar
          </Button>
          <h2 className="text-2xl font-bold">Painel Administrativo</h2>
        </div>
        <Tabs value={timeRange} onValueChange={(v) => setTimeRange(v as TimeRange)}>
          <TabsList>
            <TabsTrigger value="today">Hoje</TabsTrigger>
            <TabsTrigger value="7days">Últimos 7 dias</TabsTrigger>
            <TabsTrigger value="30days">Últimos 30 dias</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Novas Assinaturas</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.newSubscriptions}</div>
            <p className="text-xs text-muted-foreground">
              {timeRange === 'today' ? 'Hoje' : timeRange === '7days' ? 'Últimos 7 dias' : 'Últimos 30 dias'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 border-primary">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">MRR</CardTitle>
            <div className="w-12 h-12 rounded-full border-4 border-primary flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">R$ {metrics.mrr}</div>
            <p className="text-xs text-muted-foreground">Receita Mensal Recorrente</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Usuários Ativos Hoje</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.activeUsersToday}</div>
            <p className="text-xs text-muted-foreground">Total: {metrics.totalUsers}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Usuários Online</CardTitle>
            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.usersOnline}</div>
            <p className="text-xs text-muted-foreground">Agora</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Novos Membros</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.newMembersToday}</div>
            <p className="text-xs text-muted-foreground">Hoje</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Posts Criados</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.postsToday}</div>
            <p className="text-xs text-muted-foreground">Hoje • Total: {metrics.totalPosts}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Posts Denunciados</CardTitle>
            <Badge variant="destructive" className="text-xs">{metrics.reportedPosts}</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.reportedPosts}</div>
            <p className="text-xs text-muted-foreground">Aguardando moderação</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Trocas Realizadas</CardTitle>
            <RefreshCw className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalTrades}</div>
            <p className="text-xs text-muted-foreground">Total na plataforma</p>
          </CardContent>
        </Card>
      </div>

      {/* Top Active Users - Podium Style */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Top 3 Usuários Mais Ativos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center items-end gap-4 py-6">
            {topActiveUsers.length > 0 ? (
              <>
                {/* 2nd Place */}
                {topActiveUsers[1] && (
                  <div className="flex flex-col items-center">
                    <Badge className="mb-2 bg-slate-400 text-white">2º</Badge>
                    <div 
                      className="cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => handleUserClick(topActiveUsers[1].user_id)}
                    >
                      <Avatar className="h-16 w-16 border-4 border-slate-400">
                        <AvatarImage src={topActiveUsers[1].avatar_url} />
                        <AvatarFallback>{topActiveUsers[1].display_name?.[0]}</AvatarFallback>
                      </Avatar>
                    </div>
                    <p className="text-sm font-medium mt-2">{topActiveUsers[1].display_name}</p>
                    <p className="text-xs text-muted-foreground">{topActiveUsers[1].activity_count} atividades</p>
                    <div className="w-24 h-20 bg-slate-400/20 mt-2 rounded-t-lg flex items-center justify-center">
                      <span className="text-2xl font-bold text-slate-400">2</span>
                    </div>
                  </div>
                )}

                {/* 1st Place */}
                {topActiveUsers[0] && (
                  <div className="flex flex-col items-center">
                    <Badge className="mb-2 bg-yellow-500 text-black">1º</Badge>
                    <div 
                      className="cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => handleUserClick(topActiveUsers[0].user_id)}
                    >
                      <Avatar className="h-20 w-20 border-4 border-yellow-500">
                        <AvatarImage src={topActiveUsers[0].avatar_url} />
                        <AvatarFallback>{topActiveUsers[0].display_name?.[0]}</AvatarFallback>
                      </Avatar>
                    </div>
                    <p className="text-sm font-medium mt-2">{topActiveUsers[0].display_name}</p>
                    <p className="text-xs text-muted-foreground">{topActiveUsers[0].activity_count} atividades</p>
                    <div className="w-24 h-28 bg-yellow-500/20 mt-2 rounded-t-lg flex items-center justify-center">
                      <span className="text-3xl font-bold text-yellow-500">1</span>
                    </div>
                  </div>
                )}

                {/* 3rd Place */}
                {topActiveUsers[2] && (
                  <div className="flex flex-col items-center">
                    <Badge className="mb-2 bg-orange-600 text-white">3º</Badge>
                    <div 
                      className="cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => handleUserClick(topActiveUsers[2].user_id)}
                    >
                      <Avatar className="h-14 w-14 border-4 border-orange-600">
                        <AvatarImage src={topActiveUsers[2].avatar_url} />
                        <AvatarFallback>{topActiveUsers[2].display_name?.[0]}</AvatarFallback>
                      </Avatar>
                    </div>
                    <p className="text-sm font-medium mt-2">{topActiveUsers[2].display_name}</p>
                    <p className="text-xs text-muted-foreground">{topActiveUsers[2].activity_count} atividades</p>
                    <div className="w-24 h-16 bg-orange-600/20 mt-2 rounded-t-lg flex items-center justify-center">
                      <span className="text-xl font-bold text-orange-600">3</span>
                    </div>
                  </div>
                )}
              </>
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