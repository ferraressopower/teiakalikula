import { Zap, MessageCircle, Trophy, Heart, UserPlus, Share2 } from "lucide-react";
import { useState, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";

// Type definition for activities
type Activity = {
  id: number;
  type: string;
  user: { name: string; avatar: string };
  action: string;
  target: string;
  time: string;
  icon: any;
  color: string;
  animationKey?: string;
};

// Recent activities for the mobile section
const recentActivities: Activity[] = [
  {
    id: 1,
    type: "post",
    user: { name: "João", avatar: "JP" },
    action: "publicou um post no Espaço",
    target: "Bem-estar Mental",
    time: "agora",
    icon: MessageCircle,
    color: "text-gaming-neon-blue"
  },
  {
    id: 2,
    type: "quiz",
    user: { name: "Carla", avatar: "CA" },
    action: "concluiu o quiz",
    target: "Introdução ao Mindfulness",
    time: "1min",
    icon: Trophy,
    color: "text-gaming-neon-gold"
  },
  {
    id: 3,
    type: "comment",
    user: { name: "Pedro", avatar: "PE" },
    action: "comentou na publicação de",
    target: "Marina",
    time: "3min",
    icon: Heart,
    color: "text-red-400"
  },
  {
    id: 4,
    type: "join",
    user: { name: "Ana", avatar: "AN" },
    action: "entrou no Espaço",
    target: "Web3 Brasil",
    time: "5min",
    icon: UserPlus,
    color: "text-gaming-neon-green"
  },
  {
    id: 5,
    type: "share",
    user: { name: "Lucas", avatar: "LU" },
    action: "compartilhou conteúdo em",
    target: "AI Revolution",
    time: "8min",
    icon: Share2,
    color: "text-gaming-neon-purple"
  },
  {
    id: 6,
    type: "achievement",
    user: { name: "Sofia", avatar: "SO" },
    action: "desbloqueou conquista",
    target: "Mentor da Comunidade",
    time: "12min",
    icon: Trophy,
    color: "text-gaming-neon-gold"
  }
];

export function MobileActivities() {
  const [visibleActivities, setVisibleActivities] = useState(recentActivities.slice(0, 3));
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-rotation effect for activities
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % recentActivities.length;
        const newVisibleActivities = [];
        
        for (let i = 0; i < 3; i++) {
          const activityIndex = (nextIndex + i) % recentActivities.length;
          newVisibleActivities.push({
            ...recentActivities[activityIndex],
            animationKey: `${recentActivities[activityIndex].id}-${Date.now()}-${i}`
          });
        }
        
        setVisibleActivities(newVisibleActivities);
        return nextIndex;
      });
    }, 4000); // Rotate every 4 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full bg-card border border-border rounded-lg p-4 mb-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-gaming-neon-gold animate-pulse" />
          <h3 className="text-sm font-medium text-foreground">Atividades</h3>
        </div>
        <div className="h-1.5 w-1.5 bg-gaming-neon-green rounded-full animate-pulse" />
      </div>
      
      <div className="relative h-48 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="space-y-2 pr-2">
            {visibleActivities.map((activity, index) => {
              // Calculate opacity based on position (newest = full opacity, oldest = faded)
              const opacity = 1 - (index * 0.15);
              const scale = 1 - (index * 0.02);
              
              return (
                <div
                  key={activity.animationKey || activity.id}
                  className="group relative transform transition-all duration-500 ease-out animate-fade-in"
                  style={{ 
                    opacity: Math.max(opacity, 0.3),
                    transform: `translateY(${index * 2}px) scale(${scale})`,
                    zIndex: 10 - index
                  }}
                >
                  {/* Live Alert Card */}
                  <div className="relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-3 shadow-lg hover:bg-white/8 transition-all duration-300">
                    {/* Subtle glow effect for newest notification */}
                    {index === 0 && (
                      <div className="absolute inset-0 bg-gradient-to-r from-gaming-neon-blue/10 to-gaming-neon-purple/10 rounded-lg blur-sm -z-10" />
                    )}
                    
                    <div className="flex items-start gap-2.5">
                      {/* Activity Icon */}
                      <div className="flex-shrink-0 mt-0.5">
                        <div className={`p-1.5 rounded-md bg-gradient-to-br from-white/10 to-white/5 border border-white/20 ${activity.color}`}>
                          <activity.icon className="h-3 w-3" />
                        </div>
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs leading-relaxed">
                              <span className="font-medium text-white">
                                {activity.user.name}
                              </span>
                              <span className="text-white/70 ml-1">
                                {activity.action}
                              </span>
                            </p>
                            <p className="text-xs font-medium bg-gradient-to-r from-gaming-neon-blue to-gaming-neon-purple bg-clip-text text-transparent mt-0.5 truncate">
                              {activity.target}
                            </p>
                          </div>
                          <div className="flex-shrink-0 flex items-center gap-1">
                            <span className="text-xs text-white/50">
                              {activity.time}
                            </span>
                            {index === 0 && (
                              <div className="h-1 w-1 bg-gaming-neon-green rounded-full animate-pulse" />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Subtle border animation for newest */}
                    {index === 0 && (
                      <div className="absolute inset-0 rounded-lg border border-gaming-neon-blue/30 animate-pulse" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
        
        {/* Bottom fade overlay */}
        <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-card to-transparent pointer-events-none" />
      </div>
    </div>
  );
}