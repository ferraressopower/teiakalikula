import { Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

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

interface OnlineUsersModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function OnlineUsersModal({ open, onOpenChange }: OnlineUsersModalProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "online": return "bg-gaming-neon-green";
      case "away": return "bg-yellow-500";
      case "dnd": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[90vw] max-w-sm mx-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-lg">
            <Users className="h-5 w-5 mr-2 text-gaming-neon-purple" />
            Online ({onlineMembers.filter(m => m.status === "online").length})
          </DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-3">
            {onlineMembers.map((member) => (
              <div 
                key={member.name}
                className="flex items-center space-x-3 p-2 rounded-lg bg-gaming-surface/50"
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
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}