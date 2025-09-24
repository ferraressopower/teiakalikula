import { Progress } from '@/components/ui/progress';
import { useSubscription } from '@/hooks/useSubscription';
import { Card } from '@/components/ui/card';
import { Trophy, Zap } from 'lucide-react';
export function QuizProgressBar() {
  const {
    subscription,
    getQuizProgress,
    loading
  } = useSubscription();

  // Se ainda está carregando, não mostra nada para evitar flash visual
  if (loading) return null;
  if (!subscription || subscription.subscription_tier !== 'free') return null;
  const progress = getQuizProgress();
  if (!progress) return null;
  const {
    current,
    percentage
  } = progress;
  const max = 5;
  return;
}