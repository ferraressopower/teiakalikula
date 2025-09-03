
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users } from "lucide-react";

interface GroupMember {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url?: string | null;
}

interface GroupMembersModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  members: GroupMember[];
  groupName: string;
}

export function GroupMembersModal({
  open,
  onOpenChange,
  members,
  groupName,
}: GroupMembersModalProps) {
  const navigate = useNavigate();

  const handleMemberClick = (userId: string) => {
    navigate(`/profile/${userId}`);
    onOpenChange(false); // Close modal after navigation
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Membros do espaço
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {members.length} membros em "{groupName}"
          </p>
          
          <ScrollArea className="max-h-[400px] w-full">
            <div className="space-y-3 pr-4">
              {members.map((member) => (
                <div
                  key={member.user_id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => handleMemberClick(member.user_id)}
                >
                  <Avatar className="h-10 w-10 border-2 border-primary/20">
                    <AvatarImage src={member.avatar_url || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {member.display_name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate hover:text-primary transition-colors">
                      {member.display_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Clique para ver perfil
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
