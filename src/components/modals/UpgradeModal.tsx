import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Zap, Crown, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
}

export function UpgradeModal({ isOpen, onClose, reason }: UpgradeModalProps) {
  const { toast } = useToast();

  const plans = [
    {
      id: 'monthly',
      name: 'Mensal',
      price: 'R$ 79,90',
      period: '/mês',
      icon: <Sparkles className="h-5 w-5" />,
      popular: false,
      features: [
        'Para quem quer começar com leveza',
        'Acesso a todos os conteúdos e práticas',
        'Comunidade viva e eventos mensais',
        'Cancelamento a qualquer momento',
      ],
      promo: '🕸️ Valor de lançamento até 30 de março'
    },
    {
      id: 'premium',
      name: 'Anual',
      price: 'R$ 699,90',
      period: '/ano',
      icon: <Crown className="h-5 w-5" />,
      popular: true,
      features: [
        'Melhor escolha para aprofundar',
        'Economia de mais de 3 meses',
        'Acesso completo e contínuo à Teia',
        'Todas as atualizações incluídas',
      ],
      promo: '🕸️ Valor de portal de entrada até 30 de março'
    },
    {
      id: 'intermediate',
      name: 'Semestral',
      price: 'R$ 399,90',
      period: '/6 meses',
      icon: <Zap className="h-5 w-5" />,
      popular: false,
      features: [
        'Continuidade no caminho',
        'Economia de 1 mês',
        'Acesso completo às práticas e aulas',
        'Prioridade em eventos da comunidade',
      ],
      promo: '🕸️ Valor de abertura até 30 de março'
    }
  ];

  const handleUpgrade = async (planId: string) => {
    try {
      toast({
        title: 'Redirecionando para pagamento',
        description: 'Você será redirecionado para o Stripe para completar sua assinatura.',
      });

      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { planId }
      });
      
      if (error) {
        toast({
          title: 'Erro',
          description: 'Erro ao criar sessão de pagamento. Tente novamente.',
          variant: 'destructive'
        });
        return;
      }

      // Open Stripe checkout in a new tab
      window.open(data.url, '_blank');
      onClose();
    } catch (error) {
      console.error('Error creating checkout:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao processar pagamento. Tente novamente.',
        variant: 'destructive'
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-muted/20 [&::-webkit-scrollbar-thumb]:bg-primary/60 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-primary/80">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            Valores especiais de abertura da Teia até 30 de março
          </DialogTitle>
          <p className="text-center text-muted-foreground mt-2">
            {reason || 'Depois, os planos retornam ao valor regular.'}
          </p>
        </DialogHeader>

        <div className="grid md:grid-cols-3 gap-6 mt-6">
          {plans.map((plan) => (
            <Card 
              key={plan.id} 
              className={`relative p-6 flex flex-col h-full ${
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
                  <div className="text-3xl font-bold text-primary">
                    {plan.price}
                    <span className="text-sm text-muted-foreground font-normal">
                      {plan.period}
                    </span>
                  </div>
                </div>
              </div>

              <ul className="space-y-3 mb-4 flex-grow">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    {plan.popular ? (
                      <Sparkles className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                    ) : (
                      <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    )}
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              {(plan as any).promo && (
                <p className="text-xs text-muted-foreground mb-4 italic">
                  {(plan as any).promo}
                </p>
              )}

              <div className="mt-auto">
                <Button 
                  onClick={() => handleUpgrade(plan.id)}
                  variant={plan.popular ? "default" : "outline"}
                  className="w-full"
                >
                  Escolher Plano
                </Button>
              </div>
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