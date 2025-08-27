import { Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useOnlineUsers } from "@/hooks/useOnlineUsers";
import { useNavigate } from "react-router-dom";

interface OnlineUsersModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function OnlineUsersModal({ open, onOpenChange }: OnlineUsersModalProps) {
  const { onlineUsers, totalOnline, getUserAvatar, isAvatarImage } = useOnlineUsers();
  const navigate = useNavigate();

  const getBadgeForLevel = (level: number) => {
    if (level >= 20) return "Legend";
    if (level >= 15) return "Expert";
    if (level >= 10) return "Advanced";
    return "Member";
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case "Legend": return "bg-gaming-neon-gold/20 text-gaming-neon-gold";
      case "Expert": return "bg-gaming-neon-purple/20 text-gaming-neon-purple";
      case "Advanced": return "bg-gaming-neon-blue/20 text-gaming-neon-blue";
      case "Member": return "bg-gaming-neon-green/20 text-gaming-neon-green";
      default: return "bg-muted/20 text-muted-foreground";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[90vw] max-w-sm mx-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-lg">
            <Users className="h-5 w-5 mr-2 text-gaming-neon-purple" />
            Online ({totalOnline})
          </DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-3">
            {onlineUsers.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground">Nenhum usuário online</p>
              </div>
            ) : (
              onlineUsers.map((user) => {
                const badge = getBadgeForLevel(user.gamification_level || 1);
                return (
                  <div 
                    key={user.user_id}
                    className="flex items-center space-x-3 p-2 rounded-lg bg-gaming-surface/50"
                  >
                    <div 
                      className="relative cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => {
                        navigate(`/profile/${user.user_id}`);
                        onOpenChange(false);
                      }}
                    >
                      <Avatar className="h-10 w-10">
                        {isAvatarImage(user) ? (
                          <AvatarImage src={getUserAvatar(user)} alt="User avatar" />
                        ) : null}
                        <AvatarFallback className="bg-gradient-primary text-primary-foreground text-sm font-medium">
                          {getUserAvatar(user)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-gaming-neon-green rounded-full border-2 border-background"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium truncate">{user.display_name}</p>
                      </div>
                      <Badge variant="outline" className={`text-xs mt-1 ${getBadgeColor(badge)}`}>
                        {badge}
                      </Badge>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}