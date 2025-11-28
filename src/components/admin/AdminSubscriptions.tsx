import { useState, useEffect } from "react";
import { DollarSign, TrendingUp, Users, Calendar, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Subscription {
  id: string;
  user_id: string;
  plan: string;
  status: string;
  expires_at: string | null;
  created_at: string;
  user_email: string;
  user_name: string;
}

export function AdminSubscriptions() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [metrics, setMetrics] = useState({
    totalActive: 0,
    totalRevenue: 0,
    newThisMonth: 0,
    monthlyCount: 0,
    intermediateCount: 0,
    premiumCount: 0
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      // Get active subscriptions
      const { data: subsData, error } = await supabase
        .from('subscriptions')
        .select('*')
        .neq('plan', 'free')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const subs = subsData || [];

      // Get auth users for emails
      const { data: { users: authUsers } } = await supabase.auth.admin.listUsers();

      // Get profiles for names
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, display_name');

      // Merge data
      const mergedSubs: Subscription[] = subs.map((sub: any) => {
        const authUser = authUsers?.find((u: any) => u.id === sub.user_id);
        const profile = profiles?.find((p: any) => p.user_id === sub.user_id);
        
        return {
          ...sub,
          user_email: authUser?.email || 'N/A',
          user_name: profile?.display_name || 'Usuário'
        };
      });

      setSubscriptions(mergedSubs);

      // Calculate metrics
      const activeSubs = mergedSubs.filter(s => s.status === 'active');
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      const newThisMonth = mergedSubs.filter(s => 
        new Date(s.created_at) >= monthStart
      ).length;

      let revenue = 0;
      let monthlyCount = 0;
      let intermediateCount = 0;
      let premiumCount = 0;

      activeSubs.forEach(sub => {
        if (sub.plan === 'monthly') {
          revenue += 19.90;
          monthlyCount++;
        } else if (sub.plan === 'intermediate') {
          revenue += 89.90;
          intermediateCount++;
        } else if (sub.plan === 'premium') {
          revenue += 149.90;
          premiumCount++;
        }
      });

      setMetrics({
        totalActive: activeSubs.length,
        totalRevenue: Math.round(revenue),
        newThisMonth,
        monthlyCount,
        intermediateCount,
        premiumCount
      });
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar assinaturas",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getPlanBadge = (plan: string) => {
    const badges: Record<string, any> = {
      monthly: <Badge className="bg-blue-500">Mensal</Badge>,
      intermediate: <Badge className="bg-purple-500">6 Meses</Badge>,
      premium: <Badge className="bg-yellow-500 text-black">Anual</Badge>
    };
    return badges[plan] || <Badge variant="outline">{plan}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    if (status === 'active') {
      return <Badge className="bg-green-500">Ativo</Badge>;
    }
    return <Badge variant="destructive">Cancelado</Badge>;
  };

  const exportCSV = () => {
    const csv = [
      ['Nome', 'Email', 'Plano', 'Status', 'Expiração', 'Criado em'],
      ...subscriptions.map(sub => [
        sub.user_name,
        sub.user_email,
        sub.plan,
        sub.status,
        sub.expires_at ? new Date(sub.expires_at).toLocaleDateString('pt-BR') : 'N/A',
        new Date(sub.created_at).toLocaleDateString('pt-BR')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'assinaturas.csv';
    a.click();

    toast({
      title: "Exportado",
      description: "Assinaturas exportadas com sucesso"
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Gestão de Assinaturas</h2>
          <p className="text-muted-foreground">Acompanhe assinaturas e receitas</p>
        </div>
        <Button onClick={exportCSV} variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Exportar CSV
        </Button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Assinantes Ativos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalActive}</div>
            <p className="text-xs text-muted-foreground">Total de assinaturas ativas</p>
          </CardContent>
        </Card>

        <Card className="border-2 border-primary">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Valores Arrecadados</CardTitle>
            <div className="w-12 h-12 rounded-full border-4 border-primary flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">R$ {metrics.totalRevenue}</div>
            <p className="text-xs text-muted-foreground">Receita mensal recorrente</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Novos do Mês</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.newThisMonth}</div>
            <p className="text-xs text-muted-foreground">Novas assinaturas este mês</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Por Plano</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>Mensal:</span>
                <span className="font-medium">{metrics.monthlyCount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>6 Meses:</span>
                <span className="font-medium">{metrics.intermediateCount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Anual:</span>
                <span className="font-medium">{metrics.premiumCount}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subscriptions List */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Assinantes</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Carregando...</div>
          ) : (
            <div className="space-y-3">
              {subscriptions.map((sub) => (
                <div key={sub.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium">{sub.user_name}</h3>
                      {getPlanBadge(sub.plan)}
                      {getStatusBadge(sub.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">{sub.user_email}</p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Expira: {sub.expires_at ? new Date(sub.expires_at).toLocaleDateString('pt-BR') : 'Indeterminado'}
                      </span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Gerenciar assinatura
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
