import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Crown, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/useSubscription';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
}

export function UpgradeModal({ isOpen, onClose, reason }: UpgradeModalProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const { refreshSubscription } = useSubscription();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const plans = [
    {
      id: 'monthly',
      name: 'Mensal',
      price: 'R$ 29,90',
      period: '/mês',
      icon: <Sparkles className="h-5 w-5" />,
      popular: true,
      features: [
        'Quizzes ilimitados',
        'Acesso aos Espaços da Comunidade',
        'Participação em Eventos',
        'Suporte prioritário'
      ]
    },
    {
      id: 'premium',
      name: 'Premium (Anual)',
      price: 'R$ 251,16',
      period: '/ano',
      originalPrice: 'R$ 358,80',
      discount: '30% OFF',
      icon: <Crown className="h-5 w-5" />,
      popular: false,
      features: [
        'Todos os benefícios do Mensal',
        'Remix completo da comunidade',
        'Prompts exclusivos Premium',
        'Selo ⚡Premium no perfil',
        'Desconto de 30%'
      ]
    }
  ];

  const handleUpgrade = async (planId: string) => {
    if (!user) {
      toast({ title: 'Faça login para continuar', variant: 'destructive' });
      return;
    }
    try {
      setLoadingPlan(planId);

      const now = new Date();
      const expires = new Date(now);
      if (planId === 'monthly') {
        expires.setMonth(expires.getMonth() + 1);
      } else if (planId === 'premium') {
        expires.setFullYear(expires.getFullYear() + 1);
      }

      const { data: existing } = await supabase
        .from('subscriptions')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (existing?.id) {
        const { error: updateError } = await supabase
          .from('subscriptions')
          .update({
            plan: planId === 'monthly' ? 'monthly' : 'premium',
            status: 'active',
            started_at: now.toISOString(),
            expires_at: expires.toISOString(),
            updated_at: now.toISOString(),
          })
          .eq('id', existing.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from('subscriptions')
          .insert({
            user_id: user.id,
            plan: planId === 'monthly' ? 'monthly' : 'premium',
            status: 'active',
            started_at: now.toISOString(),
            expires_at: expires.toISOString(),
          });
        if (insertError) throw insertError;
      }

      await refreshSubscription();
      toast({ title: 'Plano ativado com sucesso!' });
      onClose();
    } catch (error) {
      console.error('Erro ao ativar plano', error);
      toast({ title: 'Erro ao ativar plano', variant: 'destructive' });
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            Desbloqueie Todo o Potencial da Comunidade
          </DialogTitle>
          {reason && (
            <p className="text-center text-muted-foreground mt-2">
              {reason}
            </p>
          )}
        </DialogHeader>

        <div className="grid md:grid-cols-2 gap-6 mt-6">
          {plans.map((plan) => (
            <Card 
              key={plan.id} 
              className={`relative p-6 ${
                plan.popular 
                  ? 'border-primary shadow-lg scale-105' 
                  : 'border-border'
              }`}
            >
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-primary text-primary-foreground">
                  Mais Popular
                </Badge>
              )}

              {plan.discount && (
                <Badge className="absolute -top-3 right-4 bg-gradient-to-r from-orange-500 to-red-500 text-white">
                  {plan.discount}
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
                    <div className="text-sm text-muted-foreground line-through">
                      {plan.originalPrice}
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

              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button 
                onClick={() => handleUpgrade(plan.id)}
                variant={plan.popular ? "default" : "outline"}
                className="w-full"
              >
                {plan.popular ? 'Escolher Plano' : 'Selecionar'}
              </Button>
            </Card>
          ))}
        </div>

        <div className="mt-8 p-4 bg-muted/50 rounded-lg">
          <div className="text-center text-sm text-muted-foreground">
            <p>✨ Todos os planos incluem acesso total à comunidade</p>
            <p>🔒 Pagamento seguro e pode cancelar a qualquer momento</p>
            <p>💰 Preços promocionais válidos apenas durante o lançamento</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}