import { Crown, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { UpgradeModal } from '@/components/modals/UpgradeModal';
import { useSubscription } from '@/hooks/useSubscription';
import { useUserPermissions } from '@/hooks/useUserPermissions';

export function PlanBanner() {
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const { subscription, loading } = useSubscription();
  const { permissions } = useUserPermissions();

  // Se ainda está carregando, não mostra nada para evitar flash visual
  if (loading) {
    return null;
  }

  // Não mostra para administradores
  if (permissions.isAdmin) {
    return null;
  }

  // Só mostra a faixa para usuários free
  if (!subscription || subscription.subscription_tier !== 'free') {
    return null;
  }

  return (
    <>
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-full bg-primary/20">
              <Crown className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">
                Você está no Plano Gratuito
              </h3>
              <p className="text-sm text-muted-foreground">
                Faça upgrade para o Plano Pro e tenha acesso total aos Espaços da Comunidade e Aprendizado
              </p>
            </div>
          </div>
          
          <Button 
            onClick={() => setUpgradeModalOpen(true)}
            className="bg-gradient-primary hover:bg-gradient-primary/90 shrink-0"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Upgrade Pro
          </Button>
        </div>
      </div>

      <UpgradeModal 
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        reason="Para ter acesso total à comunidade"
      />
    </>
  );
}