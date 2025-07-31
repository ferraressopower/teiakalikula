import { Users, UserPlus, Flame, TrendingUp, User, Activity as ActivityIcon, Heart, Share2, Bookmark, Trophy, Zap, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { InviteFriendsModal } from "@/components/modals/InviteFriendsModal";
import { useActivities } from "@/hooks/useActivities";

const onlineMembers = [
  { 
    name: "Sarah Chen", 
    avatar: "SC", 
    username: "sarah.chen", 
    status: "online", 
    level: 15, 
    badge: "Moderadora",
    
    profileImage: null
  },
  { 
    name: "Mike Torres", 
    avatar: "MT", 
    username: "mike.torres", 
    status: "away", 
    level: 8, 
    badge: null,
    profileImage: null
  },
  { 
    name: "Ana Silva", 
    avatar: "AS", 
    username: "ana.silva", 
    status: "online", 
    level: 22, 
    badge: "VIP",
    
    profileImage: null
  },
  { 
    name: "João Costa", 
    avatar: "JC", 
    username: "joao.costa", 
    status: "dnd", 
    level: 12, 
    badge: null,
    
    profileImage: null
  },
  { 
    name: "Lisa Wang", 
    avatar: "LW", 
    username: "lisa.wang", 
    status: "online", 
    level: 18, 
    badge: "Premium",
    
    profileImage: null
  },
  { 
    name: "Carlos Rui", 
    avatar: "CR", 
    username: "carlos.rui", 
    status: "online", 
    level: 6, 
    badge: null,
    
    profileImage: null
  },
];

// Top 3 players from the Ranking page - synced data
const topRankingPlayers = [
  {
    position: 1,
    user: { name: "Ana Silva", avatar: "AS", level: 25, badge: "Legend" },
    points: 892
  },
  {
    position: 2,
    user: { name: "Carlos Mendes", avatar: "CM", level: 23, badge: "Master" },
    points: 756
  },
  {
    position: 3,
    user: { name: "Lisa Wang", avatar: "LW", level: 22, badge: "Expert" },
    points: 623
  }
];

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

// Recent activities for the sidebar - Limited to 6 for auto-rotation
const recentActivities: Activity[] = [
  {
    id: 1,
    type: "post",
    user: { name: "João", avatar: "JP" },
    action: "publicou um post no Espaço",
    target: "Bem-estar Mental",
    time: "agora",
    icon: User,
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


export function RightSidebar() {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const [selectedMember, setSelectedMember] = useState<typeof onlineMembers[0] | null>(null);
  const [showMobileModal, setShowMobileModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const { activities, formatTimeAgo } = useActivities();
  const [visibleActivities, setVisibleActivities] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online": return "bg-gaming-neon-green";
      case "away": return "bg-yellow-500";
      case "dnd": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };


  const handleViewProfile = (member: typeof onlineMembers[0]) => {
    navigate(`/profile/${member.username}`);
    setShowMobileModal(false);
  };


  const handleMemberClick = (member: typeof onlineMembers[0]) => {
    // Removed chat functionality - no action on click
  };

  // Removed touch interactions for chat

  // UserPreviewCard removed - no chat functionality

  return (
    <aside className="w-80 h-screen bg-card border-l border-border overflow-hidden">
      <ScrollArea className="h-full">
        <div className="p-4 space-y-6">
          
          {/* Activities - Live Alert Style */}
          <div className="relative h-64">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-gaming-neon-gold animate-pulse" />
                <h3 className="text-sm font-medium text-foreground">Atividades</h3>
              </div>
              <div className="h-1.5 w-1.5 bg-gaming-neon-green rounded-full animate-pulse" />
            </div>
            
            <div className="space-y-2 overflow-hidden absolute inset-0 top-10">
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
            
            {/* Bottom fade overlay */}
            <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-card to-transparent pointer-events-none" />
          </div>

          {/* Online Members */}
          <Card className="bg-gaming-surface border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <Users className="h-5 w-5 mr-2 text-gaming-neon-purple" />
                Online ({onlineMembers.filter(m => m.status === "online").length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {onlineMembers.map((member) => {
                  const MemberItem = () => (
                    <div 
                      className="flex items-center space-x-3 p-2 rounded-lg"
                    >
                      <div className="relative">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={member.profileImage || undefined} />
                          <AvatarFallback className="bg-gradient-primary text-primary-foreground text-sm font-medium">
                            {member.avatar}
                          </AvatarFallback>
                        </Avatar>
                        <div className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background ${getStatusColor(member.status)}`}></div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <p className="text-sm font-medium truncate">{member.name}</p>
                          <Badge className="text-xs px-1 py-0 bg-gaming-neon-blue/20 text-gaming-neon-blue">
                            {member.level}
                          </Badge>
                        </div>
                        {member.badge && (
                          <Badge variant="outline" className="text-xs mt-1">
                            {member.badge}
                          </Badge>
                        )}
                      </div>
                    </div>
                  );

                  return (
                    <div key={member.name}>
                      <MemberItem />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>


          {/* Ranking - Top 3 Players */}
          <Card className="bg-gaming-surface border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <Trophy className="h-5 w-5 mr-2 text-gaming-neon-gold" />
                Ranking
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topRankingPlayers.map((player) => (
                  <div key={player.position} className="p-3 rounded-lg border border-border/50 hover:border-primary/50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        player.position === 1 
                          ? "bg-gaming-neon-gold text-gaming-dark" 
                          : player.position === 2 
                          ? "bg-gray-400 text-gaming-dark"
                          : "bg-amber-600 text-gaming-dark"
                      }`}>
                        {player.position}
                      </div>
                      
                      <Avatar className="h-8 w-8 border border-gaming-accent">
                        <AvatarFallback className="bg-gradient-gaming text-white text-xs font-semibold">
                          {player.user.avatar}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium truncate">{player.user.name}</span>
                          <Badge className={`text-xs px-1 py-0 ${
                            player.user.badge === "Legend" ? "bg-gaming-neon-gold/20 text-gaming-neon-gold" :
                            player.user.badge === "Master" ? "bg-gaming-neon-purple/20 text-gaming-neon-purple" :
                            "bg-gaming-neon-blue/20 text-gaming-neon-blue"
                          }`}>
                            {player.user.badge}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">
                            Nv. {player.user.level}
                          </span>
                          <span className="text-xs font-semibold text-gaming-neon-blue">
                            {player.points} pts
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="space-y-2">
            <Button 
              variant="gaming" 
              className="w-full"
              onClick={() => setShowInviteModal(true)}
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Convidar Amigos
            </Button>
          </div>

        </div>
      </ScrollArea>

      {/* Modal para Mobile */}
      <Dialog open={showMobileModal} onOpenChange={setShowMobileModal}>
        <DialogContent className="w-[90vw] max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle className="sr-only">Opções do usuário</DialogTitle>
          </DialogHeader>
          
          {selectedMember && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={selectedMember.profileImage || undefined} />
                  <AvatarFallback className="bg-gradient-primary text-primary-foreground text-lg">
                    {selectedMember.avatar}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{selectedMember.name}</h3>
                  <p className="text-muted-foreground">@{selectedMember.username}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge className="text-xs px-2 py-1 bg-gaming-neon-blue/20 text-gaming-neon-blue">
                      Level {selectedMember.level}
                    </Badge>
                    {selectedMember.badge && (
                      <Badge variant="outline" className="text-xs">
                        {selectedMember.badge}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Button 
                  onClick={() => handleViewProfile(selectedMember)}
                  variant="outline"
                  className="w-full"
                  size="lg"
                >
                  <User className="h-4 w-4 mr-2" />
                  Ver Perfil
                </Button>
                
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Invite Friends Modal */}
      <InviteFriendsModal 
        isOpen={showInviteModal} 
        onClose={() => setShowInviteModal(false)} 
      />
    </aside>
  );
}