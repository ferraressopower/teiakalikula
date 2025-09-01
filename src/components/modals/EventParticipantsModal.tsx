
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users } from "lucide-react";

interface RegisteredUser {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url?: string | null;
}

interface EventParticipantsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  participants: RegisteredUser[];
  eventTitle: string;
}

export function EventParticipantsModal({
  open,
  onOpenChange,
  participants,
  eventTitle,
}: EventParticipantsModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Participantes do evento
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {participants.length} participantes em "{eventTitle}"
          </p>
          
          <ScrollArea className="max-h-[400px] w-full">
            <div className="space-y-3 pr-4">
              {participants.map((participant) => (
                <div
                  key={participant.user_id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                >
                  <Avatar className="h-10 w-10 border-2 border-primary/20">
                    <AvatarImage src={participant.avatar_url || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {participant.display_name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {participant.display_name}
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
