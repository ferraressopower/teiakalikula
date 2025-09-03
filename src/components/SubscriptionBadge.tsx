import { useSubscription } from '@/hooks/useSubscription';
import { Badge } from '@/components/ui/badge';

interface SubscriptionBadgeProps {
  userId?: string;
  className?: string;
}

export function SubscriptionBadge({ className }: SubscriptionBadgeProps) {
  const { getPlanBadge } = useSubscription();
  const badge = getPlanBadge();

  if (!badge) return null;

  return (
    <Badge 
      variant="secondary" 
      className={`bg-gradient-primary text-primary-foreground font-semibold ${className}`}
    >
      {badge}
    </Badge>
  );
}