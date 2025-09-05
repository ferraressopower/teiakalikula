import { useState } from 'react';
import { Crown, Check, Zap, Star, AlertCircle, ExternalLink, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useSubscription } from '@/hooks/useSubscription';
import { UpgradeModal } from '@/components/modals/UpgradeModal';
import { CancelSubscriptionModal } from '@/components/modals/CancelSubscriptionModal';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export function SubscriptionTab() {
  const { subscription, loading, getQuizProgress, checkSubscription } = useSubscription();
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [managingSubscription, setManagingSubscription] = useState(false);
  const { toast } = useToast();

  const handleManageSubscription = async () => {
    setManagingSubscription(true);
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
      setManagingSubscription(false);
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
  const isSubscribed = currentTier !== 'free';
  const quizProgress = getQuizProgress();

  const planFeatures = {
    free: [
      'Acesso básico à comunidade',
      'Até 3 quizzes por mês',
      'Perfil público',
      'Notificações básicas'
    ],
    monthly: [
      'Tudo do plano Free',
      'Quizzes ilimitados',
      'Acesso aos Espaços',
      'Eventos exclusivos',
      'Suporte prioritário'
    ],
    intermediate: [
      'Tudo do plano Mensal',
      'Conteúdo exclusivo premium',
      'Badges especiais',
      'Desconto em eventos',
      'Acesso antecipado a recursos'
    ],
    premium: [
      'Tudo do plano Intermediário',
      'Remix de projetos Lovable',
      'Prompts exclusivos de IA',
      'Consultoria personalizada',
      'Acesso VIP a eventos'
    ]
  };

  const planNames = {
    free: 'Gratuito',
    monthly: 'Mensal',
    intermediate: 'Intermediário',
    premium: 'Premium'
  };

  const planIcons = {
    free: Star,
    monthly: Zap,
    intermediate: Crown,
    premium: Crown
  };

  const PlanIcon = planIcons[currentTier as keyof typeof planIcons];

  return (
    <div className="space-y-6">
      {/* Current Plan */}
      <Card className={isSubscribed ? 'border-primary/20 bg-primary/5' : ''}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PlanIcon className="h-5 w-5" />
            Seu Plano Atual
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold">{planNames[currentTier as keyof typeof planNames]}</h3>
              {subscription?.subscription_end && (
                <p className="text-sm text-muted-foreground">
                  Válido até {new Date(subscription.subscription_end).toLocaleDateString('pt-BR')}
                </p>
              )}
            </div>
            <Badge variant={isSubscribed ? 'default' : 'secondary'} className="text-sm">
              {isSubscribed ? '⚡ Ativo' : '🆓 Gratuito'}
            </Badge>
          </div>

          <div className="space-y-2">
            <h4 className="font-medium">Recursos incluídos:</h4>
            <ul className="space-y-1">
              {planFeatures[currentTier as keyof typeof planFeatures].map((feature, index) => (
                <li key={index} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          {/* Free Plan Quiz Limit */}
          {currentTier === 'free' && (
            <div className="space-y-2 p-3 bg-warning/10 rounded-lg border border-warning/20">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-warning" />
                <span className="text-sm font-medium">Limite de Quizzes</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{quizProgress.current} de {quizProgress.limit} quizzes este mês</span>
                  <span>{quizProgress.percentage}%</span>
                </div>
                <Progress value={quizProgress.percentage} className="h-2" />
              </div>
              {quizProgress.current >= quizProgress.limit && (
                <p className="text-xs text-warning">
                  Você atingiu o limite mensal. Faça upgrade para quizzes ilimitados!
                </p>
              )}
            </div>
          )}

          <div className="flex gap-2">
            {!isSubscribed ? (
              <Button onClick={() => setUpgradeModalOpen(true)} className="flex-1">
                <Crown className="mr-2 h-4 w-4" />
                Fazer Upgrade
              </Button>
            ) : (
              <div className="space-y-3 w-full">
                <Button 
                  variant="outline" 
                  onClick={handleManageSubscription}
                  disabled={managingSubscription}
                  className="w-full"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  {managingSubscription ? "Carregando..." : "Gerenciar Assinatura"}
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={() => setCancelModalOpen(true)}
                  className="w-full"
                >
                  Cancelar Assinatura
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Available Plans */}
      {!isSubscribed && (
        <Card>
          <CardHeader>
            <CardTitle>Planos Disponíveis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {['monthly', 'intermediate', 'premium'].map((plan) => {
                const Icon = planIcons[plan as keyof typeof planIcons];
                return (
                  <div key={plan} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      <h4 className="font-medium">{planNames[plan as keyof typeof planNames]}</h4>
                      {plan === 'intermediate' && (
                        <Badge variant="secondary" className="text-xs">Popular</Badge>
                      )}
                    </div>
                    <ul className="space-y-1 text-sm">
                      {planFeatures[plan as keyof typeof planFeatures].slice(0, 3).map((feature, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <Check className="h-3 w-3 text-primary" />
                          {feature}
                        </li>
                      ))}
                      {planFeatures[plan as keyof typeof planFeatures].length > 3 && (
                        <li className="text-muted-foreground">+ mais recursos</li>
                      )}
                    </ul>
                  </div>
                );
              })}
            </div>
            <Button 
              onClick={() => setUpgradeModalOpen(true)} 
              className="w-full mt-4"
            >
              Ver Todos os Planos
            </Button>
          </CardContent>
        </Card>
      )}

      <UpgradeModal 
        isOpen={upgradeModalOpen} 
        onClose={() => setUpgradeModalOpen(false)} 
      />
      
      <CancelSubscriptionModal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        onSuccess={checkSubscription}
      />
    </div>
  );
}