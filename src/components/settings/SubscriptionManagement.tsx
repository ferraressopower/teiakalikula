import { useState, useEffect } from 'react';
import { Crown, Check, Zap, Star, AlertCircle, ExternalLink, CreditCard, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export function SubscriptionManagement() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchSubscriptionData = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      // Fetch from subscribers table
      const { data, error } = await supabase
        .from('subscribers')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code === 'PGRST116') {
        // No subscription found, create default
        setSubscription({
          user_id: user.id,
          subscription_tier: 'free',
          subscribed: false
        });
      } else if (error) {
        console.error('Error fetching subscription:', error);
        setSubscription(null);
      } else {
        setSubscription(data);
      }
    } catch (error) {
      console.error('Error fetching subscription:', error);
      setSubscription(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptionData();
  }, [user?.id]);

  const handleSubscribe = async (planType: string) => {
    setActionLoading(planType);
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { planId: planType }
      });
      
      if (error) throw error;
      
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Error creating checkout:', error);
      toast({
        title: "Erro",
        description: "Não foi possível iniciar o processo de assinatura.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleManageSubscription = async () => {
    setActionLoading('manage');
    try {
      const { data, error } = await supabase.functions.invoke('customer-portal');
      if (error) throw error;
      
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Error opening customer portal:', error);
      toast({
        title: "Erro",
        description: "Não foi possível abrir o portal de gerenciamento.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancelSubscription = async () => {
    setActionLoading('cancel');
    try {
      const { error } = await supabase.rpc('cancel_subscription', {
        user_uuid: user?.id
      });
      
      if (error) throw error;
      
      await fetchSubscriptionData();
      toast({
        title: "Assinatura Cancelada",
        description: "Sua assinatura foi cancelada com sucesso.",
      });
    } catch (error) {
      console.error('Error canceling subscription:', error);
      toast({
        title: "Erro",
        description: "Não foi possível cancelar a assinatura.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-32 bg-muted/20 rounded-lg animate-pulse" />
        <div className="h-24 bg-muted/20 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!subscription) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-medium mb-2">Erro ao carregar assinatura</h3>
          <p className="text-muted-foreground">
            Não foi possível carregar as informações da sua assinatura.
          </p>
        </CardContent>
      </Card>
    );
  }

  const currentTier = subscription?.subscription_tier || 'free';
  const isSubscribed = subscription?.subscribed || false;

  const plans = [
    {
      id: 'monthly',
      name: 'Mensal',
      price: 'R$ 29,90',
      period: '/mês',
      icon: Zap,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      features: [
        'Acesso completo aos Espaços',
        'Quizzes ilimitados',
        'Eventos exclusivos',
        'Suporte prioritário',
        'Perfil destacado'
      ]
    },
    {
      id: 'intermediate',
      name: 'Intermediário',
      price: 'R$ 49,90',
      period: '/mês',
      icon: Crown,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      popular: true,
      features: [
        'Tudo do plano Mensal',
        'Conteúdo exclusivo premium',
        'Badges especiais',
        'Desconto em eventos',
        'Acesso antecipado a recursos',
        'Consultoria em grupo'
      ]
    },
    {
      id: 'premium',
      name: 'Premium',
      price: 'R$ 99,90',
      period: '/mês',
      icon: Star,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      features: [
        'Tudo do plano Intermediário',
        'Remix de projetos Lovable',
        'Prompts exclusivos de IA',
        'Consultoria personalizada 1:1',
        'Acesso VIP a eventos',
        'Projetos privados ilimitados'
      ]
    }
  ];

  const currentPlan = plans.find(p => p.id === currentTier);

  return (
    <div className="space-y-6">
      {/* Current Subscription Status */}
      {isSubscribed && (
        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {currentPlan && <currentPlan.icon className="h-5 w-5" />}
              Sua Assinatura Ativa
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold">{currentPlan?.name || 'Plano Ativo'}</h3>
                {subscription?.subscription_end && (
                  <p className="text-sm text-muted-foreground">
                    Próxima cobrança: {new Date(subscription.subscription_end).toLocaleDateString('pt-BR')}
                  </p>
                )}
              </div>
              <Badge variant="default" className="bg-green-100 text-green-800 border-green-200">
                ✅ Ativo
              </Badge>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                variant="outline" 
                onClick={handleManageSubscription}
                disabled={actionLoading === 'manage'}
                className="flex-1"
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                {actionLoading === 'manage' ? "Carregando..." : "Gerenciar Assinatura"}
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleCancelSubscription}
                disabled={actionLoading === 'cancel'}
                className="flex-1"
              >
                <X className="mr-2 h-4 w-4" />
                {actionLoading === 'cancel' ? "Cancelando..." : "Cancelar Assinatura"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Free Plan Status */}
      {!isSubscribed && (
        <Card className="border-muted">
          <CardContent className="p-6 text-center">
            <div className="mb-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-muted">
                <Star className="h-6 w-6 text-muted-foreground" />
              </div>
            </div>
            <h3 className="text-lg font-semibold mb-2">Plano Gratuito</h3>
            <p className="text-muted-foreground mb-4">
              Você está usando o plano gratuito. Faça upgrade para desbloquear recursos premium!
            </p>
            <Badge variant="secondary">🆓 Gratuito</Badge>
          </CardContent>
        </Card>
      )}

      {/* Available Plans */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">
          {isSubscribed ? 'Fazer Upgrade ou Trocar de Plano' : 'Escolha Seu Plano'}
        </h3>
        
        <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-3">
          {plans.map((plan) => {
            const PlanIcon = plan.icon;
            const isCurrentPlan = isSubscribed && currentTier === plan.id;
            
            return (
              <Card 
                key={plan.id} 
                className={`relative transition-all duration-200 hover:shadow-lg ${
                  plan.popular 
                    ? 'border-primary shadow-md' 
                    : isCurrentPlan 
                      ? 'border-green-200 bg-green-50/50'
                      : 'border-border hover:border-primary/50'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground px-3 py-1">
                      🔥 Mais Popular
                    </Badge>
                  </div>
                )}
                
                {isCurrentPlan && (
                  <div className="absolute -top-3 right-4">
                    <Badge className="bg-green-100 text-green-800 border-green-200">
                      ✅ Seu Plano
                    </Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-4">
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full ${plan.bgColor} mb-4`}>
                    <PlanIcon className={`h-6 w-6 ${plan.color}`} />
                  </div>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <div className="space-y-1">
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-3xl font-bold">{plan.price}</span>
                      <span className="text-muted-foreground">{plan.period}</span>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button 
                    onClick={() => handleSubscribe(plan.id)}
                    disabled={actionLoading === plan.id || isCurrentPlan}
                    className={`w-full ${
                      plan.popular 
                        ? 'bg-primary hover:bg-primary/90' 
                        : 'bg-secondary hover:bg-secondary/90'
                    }`}
                    variant={plan.popular ? "default" : "secondary"}
                  >
                    <CreditCard className="mr-2 h-4 w-4" />
                    {actionLoading === plan.id 
                      ? "Carregando..." 
                      : isCurrentPlan 
                        ? "Plano Atual"
                        : isSubscribed 
                          ? "Trocar para este Plano" 
                          : "Assinar Agora"
                    }
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Benefits */}
      <Card>
        <CardHeader>
          <CardTitle>Por que fazer upgrade?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <Zap className="h-4 w-4 text-blue-500" />
                Acesso Total aos Espaços
              </h4>
              <p className="text-sm text-muted-foreground">
                Participe de todos os espaços da comunidade e eventos exclusivos.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <Crown className="h-4 w-4 text-amber-500" />
                Conteúdo Exclusivo
              </h4>
              <p className="text-sm text-muted-foreground">
                Acesso a conteúdos, tutoriais e recursos premium da comunidade.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}