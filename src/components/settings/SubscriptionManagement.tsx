import { useState, useEffect } from 'react';
import { Crown, Check, Zap, AlertCircle, ExternalLink, CreditCard, X } from 'lucide-react';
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
        // Save attribution intent before redirecting to Stripe
        if (user?.id) {
          try {
            localStorage.setItem('email_conversion_pending', JSON.stringify({
              user_id: user.id,
              timestamp: Date.now(),
            }));
          } catch {}
        }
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
      icon: <Zap className="h-5 w-5" />,
      popular: false,
      features: [
        'Quizzes ilimitados',
        'Acesso aos Espaços da Comunidade',
        'Conteúdos exclusivos nos Espaços',
        'Crie pins ilimitados no mapa de trocas de ervas!',
        'Suporte prioritário'
      ]
    },
    {
      id: 'intermediate',
      name: 'Intermediário',
      price: 'R$ 129,90',
      period: '/6 meses',
      originalPrice: 'R$ 179,40',
      discount: '28% OFF',
      icon: <Zap className="h-5 w-5" />,
      popular: true,
      features: [
        'Todos os benefícios do Mensal',
        'Crie pins ilimitados no mapa de trocas de ervas!',
        'Selo ⚡Intermediário no perfil',
        'Desconto de 28%'
      ]
    },
    {
      id: 'premium',
      name: 'Premium',
      price: 'R$ 779,90',
      period: '/ano',
      originalPrice: 'R$ 1.079,40',
      discount: '28% OFF',
      icon: <Crown className="h-5 w-5" />,
      popular: false,
      features: [
        'Todos os benefícios do Intermediário',
        'Crie pins ilimitados no mapa de trocas de ervas!',
        'Selo ⚡Premium no perfil',
        'Acesso vitalício a atualizações'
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
              {currentPlan && currentPlan.icon}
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
              <Crown className="h-6 w-6 text-muted-foreground" />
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
      <div className="space-y-6">
        <h3 className="text-center text-2xl font-bold">
          {isSubscribed ? 'Fazer Upgrade ou Trocar de Plano' : 'Desbloqueie Todo o Potencial da Comunidade'}
        </h3>
        
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isCurrentPlan = isSubscribed && currentTier === plan.id;
            
            return (
              <Card 
                key={plan.id} 
                className={`relative p-6 flex flex-col h-full ${
                  plan.popular 
                    ? 'border-primary shadow-lg scale-105' 
                    : isCurrentPlan 
                      ? 'border-green-200 bg-green-50/50'
                      : 'border-border'
                }`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-primary text-primary-foreground">
                    Mais Popular
                  </Badge>
                )}
                
                {isCurrentPlan && (
                  <Badge className="absolute -top-3 right-4 bg-green-100 text-green-800 border-green-200">
                    ✅ Seu Plano
                  </Badge>
                )}

                <div className="text-center mb-6">
                  <div className="flex items-center justify-center mb-3">
                    <div className={`p-2 rounded-full ${
                      plan.popular ? 'bg-primary text-primary-foreground' : 'bg-secondary'
                    }`}>
                      {plan.icon}
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                  
                  <div className="space-y-1">
                    {plan.originalPrice && (
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-sm text-muted-foreground line-through">
                          {plan.originalPrice}
                        </span>
                        <Badge variant="secondary" className="text-xs">
                          {plan.discount}
                        </Badge>
                      </div>
                    )}
                    <div className="text-3xl font-bold text-primary">
                      {plan.price}
                      <span className="text-sm text-muted-foreground font-normal">
                        {plan.period}
                      </span>
                    </div>
                  </div>
                </div>

                <ul className="space-y-3 mb-6 flex-grow">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto">
                  <Button 
                    onClick={() => handleSubscribe(plan.id)}
                    disabled={actionLoading === plan.id || isCurrentPlan}
                    variant={plan.popular ? "default" : "outline"}
                    className="w-full"
                  >
                    <CreditCard className="mr-2 h-4 w-4" />
                    {actionLoading === plan.id 
                      ? "Carregando..." 
                      : isCurrentPlan 
                        ? "Plano Atual"
                        : isSubscribed 
                          ? "Trocar para este Plano" 
                          : "Escolher Plano"
                    }
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="mt-8 p-4 bg-muted/50 rounded-lg">
          <div className="text-center text-sm text-muted-foreground">
            <p>✨ Todos os planos incluem acesso total à comunidade</p>
            <p>🔒 Pagamento seguro e pode cancelar a qualquer momento</p>
            <p>💰 Preços promocionais válidos apenas durante o lançamento</p>
          </div>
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