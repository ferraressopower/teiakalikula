import { useState, useEffect } from 'react';
import { Trophy, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface Achievement {
  id: number;
  name: string;
  description: string;
  points: number;
  icon: string;
  iconColor: string;
}

interface AchievementToastProps {
  achievement: Achievement | null;
  onClose: () => void;
}

export function AchievementToast({ achievement, onClose }: AchievementToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (achievement) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300); // Wait for animation to complete
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [achievement, onClose]);

  if (!achievement) return null;

  return (
    <div className="fixed top-4 right-4 z-50">
      <Card 
        className={`
          bg-gaming-surface border border-gaming-neon-green/30 shadow-neon p-4 min-w-[320px] max-w-[400px]
          transform transition-all duration-300 ease-in-out
          ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
        `}
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-gaming-neon-green/20 rounded-full flex items-center justify-center">
              <Trophy className="w-6 h-6 text-gaming-neon-green" />
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-gaming-neon-green">Conquista Desbloqueada!</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsVisible(false);
                  setTimeout(onClose, 300);
                }}
                className="p-1 h-auto text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-2xl ${achievement.iconColor}`}>
                {achievement.icon}
              </span>
              <div>
                <p className="font-medium text-foreground">{achievement.name}</p>
                <p className="text-sm text-muted-foreground">{achievement.description}</p>
              </div>
            </div>
            
            <Badge className="bg-gaming-neon-green/20 text-gaming-neon-green border-gaming-neon-green/30">
              +{achievement.points} XP
            </Badge>
          </div>
        </div>
      </Card>
    </div>
  );
}