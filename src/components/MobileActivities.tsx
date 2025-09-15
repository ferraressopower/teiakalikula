import { Zap, MessageCircle, Trophy, Heart, UserPlus, Share2, Bookmark, Activity as ActivityIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useActivities } from "@/hooks/useActivities";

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

export function MobileActivities() {
  const { activities, formatTimeAgo } = useActivities();
  const [visibleActivities, setVisibleActivities] = useState<Activity[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Function to render text with emojis properly
  const renderTextWithEmojis = (text: string) => {
    return text || '';
  };

  // Get icon for activity type
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'post': return MessageCircle;
      case 'comment': return MessageCircle;
      case 'like': return Heart;
      case 'join': return UserPlus;
      case 'share': return Share2;
      case 'bookmark': return Bookmark;
      case 'achievement': return Trophy;
      default: return ActivityIcon;
    }
  };

  // Get color for activity type
  const getActivityColor = (type: string) => {
    switch (type) {
      case 'post': return 'text-gaming-neon-blue';
      case 'comment': return 'text-gaming-neon-blue';
      case 'like': return 'text-red-400';
      case 'join': return 'text-gaming-neon-green';
      case 'share': return 'text-gaming-neon-purple';
      case 'bookmark': return 'text-gaming-neon-gold';
      case 'achievement': return 'text-gaming-neon-gold';
      default: return 'text-muted-foreground';
    }
  };

  // Auto-rotation effect for activities using real data
  useEffect(() => {
    if (activities.length === 0) return;

    const updateVisibleActivities = () => {
      const latestActivities = activities.slice(0, 6); // Get latest 6 activities
      if (latestActivities.length === 0) return;

      const nextIndex = currentIndex % latestActivities.length;
      const newVisibleActivities = [];
      
      for (let i = 0; i < Math.min(3, latestActivities.length); i++) {
        const activityIndex = (nextIndex + i) % latestActivities.length;
        const activity = latestActivities[activityIndex];
        newVisibleActivities.push({
          id: activity.id,
          user: { 
            name: activity.user_name || 'Usuário', 
            avatar: activity.user_avatar || 'U' 
          },
          action: activity.action_text,
          target: activity.target_text || '',
          time: formatTimeAgo(activity.created_at),
          icon: getActivityIcon(activity.activity_type),
          color: getActivityColor(activity.activity_type),
          animationKey: `${activity.id}-${Date.now()}-${i}`
        });
      }
      
      setVisibleActivities(newVisibleActivities);
    };

    updateVisibleActivities();

    const interval = setInterval(() => {
      setCurrentIndex(prev => prev + 1);
    }, 4000); // Rotate every 4 seconds

    return () => clearInterval(interval);
  }, [activities, currentIndex, formatTimeAgo]);

  // Update visible activities when activities change
  useEffect(() => {
    if (activities.length > 0) {
      setCurrentIndex(0); // Reset rotation when new activities arrive
    }
  }, [activities]);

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
                  <div className="relative bg-white/5 backdrop-blur-sm border border-primary/30 rounded-lg p-3 shadow-lg hover:bg-primary/5 transition-all duration-300">
                    {/* Subtle glow effect for newest notification */}
                    {index === 0 && (
                      <div className="absolute inset-0 bg-gradient-to-r from-gaming-neon-blue/10 to-gaming-neon-purple/10 rounded-lg blur-sm -z-10" />
                    )}
                    
                    <div className="flex items-start gap-2.5">
                      {/* Activity Icon */}
                      <div className="flex-shrink-0 mt-0.5">
                        <div className={`p-1.5 rounded-md bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 ${activity.color}`}>
                          <activity.icon className="h-3 w-3" />
                        </div>
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1 pr-2">
                            <p className="text-xs leading-relaxed">
                              <span className="font-medium text-white truncate inline-block max-w-[120px] align-bottom">
                                {activity.user.name}
                              </span>
                              <span className="text-white/70 ml-1">
                                {activity.action}
                              </span>
                            </p>
                            <p className="text-xs text-foreground mt-0.5 truncate">
                              {renderTextWithEmojis(activity.target)}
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