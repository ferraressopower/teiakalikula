import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock, Crown, Zap } from 'lucide-react';
import { useState } from 'react';
import { UpgradeModal } from '@/components/modals/UpgradeModal';
import { useSubscription } from '@/hooks/useSubscription';
import { useUserPermissions } from '@/hooks/useUserPermissions';

interface AccessRestrictionMessageProps {
  feature: 'spaces' | 'events' | 'exclusive_content' | 'lovable_remix';
  title?: string;
  description?: string;
  className?: string;
}

export function AccessRestrictionMessage({ 
  feature, 
  title, 
  description, 
  className 
}: AccessRestrictionMessageProps) {
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const { loading } = useSubscription();
  const { permissions } = useUserPermissions();

  // Se ainda está carregando, não mostra nada para evitar flash visual
  if (loading) {
    return null;
  }

  // Não mostra para administradores
  if (permissions.isAdmin) {
    return null;
  }

  const getFeatureConfig = () => {
    switch (feature) {
      case 'spaces':
        return {
          icon: <Zap className="h-8 w-8 text-primary" />,
          title: title || 'Espaços Exclusivos para Membros',
          description: description || 'Esta área é exclusiva para membros Pro. Atualize seu plano para participar dos espaços da comunidade.',
          requiredPlan: 'Mensal ou superior'
        };
      case 'events':
        return {
          icon: <Crown className="h-8 w-8 text-primary" />,
          title: title || 'Eventos Exclusivos',
          description: description || 'Os eventos são exclusivos para membros Pro. Faça upgrade para participar e interagir.',
          requiredPlan: 'Mensal ou superior'
        };
      case 'exclusive_content':
        return {
          icon: <Zap className="h-8 w-8 text-amber-500" />,
          title: title || 'Conteúdo Exclusivo',
          description: description || 'Este conteúdo é exclusivo para membros Intermediário e Premium.',
          requiredPlan: 'Intermediário ou Premium'
        };
      case 'lovable_remix':
        return {
          icon: <Crown className="h-8 w-8 text-purple-500" />,
          title: title || 'Remix Lovable Premium',
          description: description || 'O acesso ao remix completo da comunidade é exclusivo para membros Premium.',
          requiredPlan: 'Premium'
        };
      default:
        return {
          icon: <Lock className="h-8 w-8 text-primary" />,
          title: title || 'Acesso Restrito',
          description: description || 'Esta funcionalidade requer um plano premium.',
          requiredPlan: 'Premium'
        };
    }
  };

  const config = getFeatureConfig();

  return (
    <>
      <Card className={`p-8 text-center bg-gradient-to-br from-background to-muted/50 border-primary/20 ${className}`}>
        <div className="flex flex-col items-center space-y-4">
          <div className="p-4 rounded-full bg-primary/10">
            {config.icon}
          </div>
          
          <div className="space-y-2">
            <h3 className="text-xl font-semibold">{config.title}</h3>
            <p className="text-muted-foreground max-w-md">
              {config.description}
            </p>
            <p className="text-sm text-primary font-medium">
              Plano necessário: {config.requiredPlan}
            </p>
          </div>

          <Button 
            onClick={() => setUpgradeModalOpen(true)}
            className="bg-gradient-primary hover:bg-gradient-primary/90"
          >
            <Crown className="h-4 w-4 mr-2" />
            Fazer Upgrade Agora
          </Button>
          
          <p className="text-xs text-muted-foreground">
            Cancele a qualquer momento • Acesso imediato após o pagamento
          </p>
        </div>
      </Card>

      <UpgradeModal 
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        reason={`Para acessar: ${config.title}`}
      />
    </>
  );
}