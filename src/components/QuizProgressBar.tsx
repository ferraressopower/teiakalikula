import { Progress } from '@/components/ui/progress';
import { useSubscription } from '@/hooks/useSubscription';
import { Card } from '@/components/ui/card';
import { Trophy, Zap } from 'lucide-react';

export function QuizProgressBar() {
  const { subscription, getQuizProgress, loading } = useSubscription();
  
  // Se ainda está carregando, não mostra nada para evitar flash visual
  if (loading) return null;
  
  if (!subscription || subscription.subscription_tier !== 'free') return null;

  const progress = getQuizProgress();
  if (!progress) return null;
  
  const { current, percentage } = progress;
  const max = 5;

  return (
    <Card className="p-4 mb-6 bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-full bg-primary/10">
          <Trophy className="h-4 w-4 text-primary" />
        </div>
        
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">
              Progresso dos Quizzes
            </span>
            <span className="text-xs text-muted-foreground">
              {current}/{max} concluídos
            </span>
          </div>
          
          <Progress 
            value={percentage} 
            className="h-2 bg-secondary"
          />
          
          {current >= max && (
            <div className="flex items-center gap-1 mt-2 text-xs text-amber-600 dark:text-amber-400">
              <Zap className="h-3 w-3" />
              <span>Limite atingido! Faça upgrade para continuar</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}